from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
ADMIN_JWT_SECRET = os.environ['ADMIN_JWT_SECRET']
JWT_ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    name: str
    description: str
    category: str
    occasion: str
    material: str
    dimensions: str
    care_instructions: str
    price: float
    discount_percent: float = 0.0
    stock: int
    image_url: str
    video_url: Optional[str] = None
    collection_ids: List[str] = Field(default_factory=list)
    featured: bool = False
    created_at: str


class ProductListResponse(BaseModel):
    products: List[Product]
    total: int


class ProductInCart(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, default=1)


class CartUpdateRequest(BaseModel):
    quantity: int = Field(ge=1)


class CartItemResponse(BaseModel):
    product: Product
    quantity: int
    unit_price: float
    line_total: float


class CartResponse(BaseModel):
    cart_id: str
    items: List[CartItemResponse]
    subtotal: float
    total_items: int


class CheckoutRequest(BaseModel):
    cart_id: str
    full_name: str
    email: str
    phone: str
    address_line: str
    city: str
    state: str
    postal_code: str
    payment_method: Literal["cod", "razorpay_pending"] = "cod"
    notes: Optional[str] = None


class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: float
    line_total: float


class OrderConfirmation(BaseModel):
    order_id: str
    status: str
    payment_status: str
    created_at: str
    customer_name: str
    subtotal: float
    items: List[OrderItem]


class FilterResponse(BaseModel):
    categories: List[str]
    occasions: List[str]
    collections: List[str]


class Collection(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    name: str
    slug: str
    description: str
    banner_image: str
    featured: bool = False
    created_at: str


class CollectionCreate(BaseModel):
    name: str
    slug: str
    description: str
    banner_image: str
    featured: bool = False


class CollectionUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    banner_image: Optional[str] = None
    featured: Optional[bool] = None


class Discount(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    title: str
    code: str
    discount_percent: float = Field(ge=0, le=100)
    start_date: str
    end_date: str
    active: bool = True


class DiscountCreate(BaseModel):
    title: str
    code: str
    discount_percent: float = Field(ge=0, le=100)
    start_date: str
    end_date: str
    active: bool = True


class DiscountUpdate(BaseModel):
    title: Optional[str] = None
    code: Optional[str] = None
    discount_percent: Optional[float] = Field(default=None, ge=0, le=100)
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    active: Optional[bool] = None


class ProductAdminCreate(BaseModel):
    name: str
    description: str
    category: str
    occasion: str
    material: str
    dimensions: str
    care_instructions: str
    price: float
    discount_percent: float = Field(ge=0, le=100, default=0.0)
    stock: int = Field(ge=0)
    image_url: str
    video_url: Optional[str] = None
    collection_ids: List[str] = Field(default_factory=list)
    featured: bool = False


class ProductAdminUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    occasion: Optional[str] = None
    material: Optional[str] = None
    dimensions: Optional[str] = None
    care_instructions: Optional[str] = None
    price: Optional[float] = None
    discount_percent: Optional[float] = Field(default=None, ge=0, le=100)
    stock: Optional[int] = Field(default=None, ge=0)
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    collection_ids: Optional[List[str]] = None
    featured: Optional[bool] = None


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminLoginResponse(BaseModel):
    token: str
    admin_email: str


class AnalyticsEventCreate(BaseModel):
    session_id: str
    path: str
    event_type: Literal["page_view", "add_to_cart", "checkout_start", "order_placed"]
    value: Optional[float] = None


class InquiryCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    message: str


class NewsletterCreate(BaseModel):
    email: str


class AdminMetricsResponse(BaseModel):
    total_products: int
    total_collections: int
    total_orders: int
    total_revenue: float
    total_visits: int
    unique_sessions: int
    total_inquiries: int
    total_subscribers: int
    active_discounts: int


class AdminUserDataResponse(BaseModel):
    inquiries: List[dict]
    subscribers: List[dict]


class OrderAdminRecord(BaseModel):
    order_id: str
    customer_name: str
    email: str
    subtotal: float
    payment_status: str
    status: str
    created_at: str


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _slug_from_name(name: str) -> str:
    return "".join(char.lower() if char.isalnum() else "-" for char in name).strip("-")


def _compute_effective_price(price: float, discount_percent: float) -> float:
    return round(float(price) * (1 - (float(discount_percent) / 100)), 2)


def _normalize_product(doc: dict) -> dict:
    product = dict(doc)
    product.setdefault("discount_percent", 0.0)
    product.setdefault("video_url", None)
    product.setdefault("collection_ids", [])
    product.setdefault("featured", False)
    product.setdefault("created_at", _iso_now())
    return product


def _create_access_token(admin_email: str) -> str:
    payload = {
        "sub": admin_email,
        "exp": int(datetime.now(timezone.utc).timestamp()) + (60 * 60 * 12),
    }
    return jwt.encode(payload, ADMIN_JWT_SECRET, algorithm=JWT_ALGORITHM)


async def _get_current_admin(authorization: str = Header(default="")):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")

    token = authorization.replace("Bearer ", "")
    try:
        payload = jwt.decode(token, ADMIN_JWT_SECRET, algorithms=[JWT_ALGORITHM])
        admin_email = payload.get("sub")
        if not admin_email:
            raise HTTPException(status_code=401, detail="Unauthorized")
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc

    admin = await db.admin_users.find_one({"email": admin_email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return admin


SAMPLE_COLLECTIONS: List[dict] = [
    {
        "id": "col-heritage-sarees",
        "name": "Heritage Sarees",
        "slug": "heritage-sarees",
        "description": "Timeless drapes for royal ceremonies.",
        "banner_image": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/lxbon5cq_IMG_4625.PNG",
        "featured": True,
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "col-bridal-couture",
        "name": "Bridal Couture",
        "slug": "bridal-couture",
        "description": "Handcrafted bridal signatures.",
        "banner_image": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/al9oq9uu_IMG_4622.PNG",
        "featured": True,
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "col-festive-edit",
        "name": "Festive Edit",
        "slug": "festive-edit",
        "description": "Rich silhouettes for mehfils and receptions.",
        "banner_image": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/gq48ljyh_IMG_4624.PNG",
        "featured": False,
        "created_at": "2026-03-16T00:00:00+00:00",
    },
]


SAMPLE_PRODUCTS: List[dict] = [
    {
        "id": "arc-maroon-heirloom-saree",
        "name": "Maroon Heirloom Saree",
        "description": "Zari embroidered maroon drape inspired by dynasty court silhouettes.",
        "category": "Sarees",
        "occasion": "Wedding",
        "material": "Silk Organza with Zari",
        "dimensions": "6.3m drape + blouse piece",
        "care_instructions": "Dry clean only. Store folded in muslin.",
        "price": 18999.0,
        "discount_percent": 10.0,
        "stock": 12,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1737515046615-effce40918e2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
        "video_url": "https://assets.mixkit.co/videos/preview/mixkit-royal-palace-corridor-7423-large.mp4",
        "collection_ids": ["col-heritage-sarees", "col-bridal-couture"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "arc-rose-regalia-set",
        "name": "Rose Regalia Set",
        "description": "Pink couture saree with hand-finished gota borders for festive evenings.",
        "category": "Couture",
        "occasion": "Festive",
        "material": "Georgette Silk with Handwork",
        "dimensions": "6.2m drape + blouse piece",
        "care_instructions": "Steam press only. Keep in cool dry place.",
        "price": 16499.0,
        "discount_percent": 5.0,
        "stock": 8,
        "featured": True,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/al9oq9uu_IMG_4622.PNG",
        "video_url": None,
        "collection_ids": ["col-bridal-couture", "col-festive-edit"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "arc-aqua-court-saree",
        "name": "Aqua Court Saree",
        "description": "Aqua drape with mirror discs and maroon accents inspired by royal interiors.",
        "category": "Sarees",
        "occasion": "Reception",
        "material": "Net Silk with Mirror Work",
        "dimensions": "6.4m drape + blouse piece",
        "care_instructions": "Dry clean only. Avoid direct heat.",
        "price": 17499.0,
        "discount_percent": 0.0,
        "stock": 30,
        "featured": True,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/gq48ljyh_IMG_4624.PNG",
        "video_url": None,
        "collection_ids": ["col-festive-edit", "col-heritage-sarees"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "arc-crimson-haveli-veil",
        "name": "Crimson Haveli Veil",
        "description": "Red statement drape for bridal portraits and ceremonial entries.",
        "category": "Dupattas",
        "occasion": "Bridal",
        "material": "Chiffon with Gold Thread Embroidery",
        "dimensions": "2.8m veil",
        "care_instructions": "Dry clean and drape flat for storage.",
        "price": 9899.0,
        "discount_percent": 0.0,
        "stock": 14,
        "featured": False,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/lxbon5cq_IMG_4625.PNG",
        "video_url": None,
        "collection_ids": ["col-bridal-couture"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "arc-gilded-mehfil-drape",
        "name": "Gilded Mehfil Drape",
        "description": "Gold-toned ensemble for sangeet nights with hand-braided borders.",
        "category": "Lehengas",
        "occasion": "Sangeet",
        "material": "Banarasi Blend",
        "dimensions": "Semi-stitched set",
        "care_instructions": "Store in garment bag. Do not bleach.",
        "price": 22499.0,
        "discount_percent": 12.0,
        "stock": 16,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1651132151155-15f37e808f52?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
        "video_url": None,
        "collection_ids": ["col-festive-edit"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
    {
        "id": "arc-modern-raj-saree",
        "name": "Modern Raj Saree",
        "description": "Contemporary drape rooted in old court embroidery motifs.",
        "category": "Sarees",
        "occasion": "Cocktail",
        "material": "Soft Silk Tissue",
        "dimensions": "6.1m drape + blouse piece",
        "care_instructions": "Dry clean only.",
        "price": 15999.0,
        "discount_percent": 0.0,
        "stock": 20,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1749318104909-ee768bac4d7e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHw0fHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
        "video_url": None,
        "collection_ids": ["col-heritage-sarees"],
        "created_at": "2026-03-16T00:00:00+00:00",
    },
]

SAMPLE_DISCOUNTS: List[dict] = [
    {
        "id": "disc-royal-10",
        "title": "Royal Edit Offer",
        "code": "ROYAL10",
        "discount_percent": 10.0,
        "start_date": "2026-03-16",
        "end_date": "2026-12-31",
        "active": True,
    }
]


async def seed_products_if_empty() -> None:
    existing_count = await db.products.count_documents({"id": {"$regex": "^arc-"}})
    if existing_count == 0:
        total_count = await db.products.count_documents({})
        if total_count > 0:
            await db.products.delete_many({})
        await db.products.insert_many(SAMPLE_PRODUCTS)


async def seed_collections_if_empty() -> None:
    count = await db.collections.count_documents({"id": {"$regex": "^col-"}})
    if count == 0:
        await db.collections.delete_many({})
        await db.collections.insert_many(SAMPLE_COLLECTIONS)


async def seed_discounts_if_empty() -> None:
    count = await db.discounts.count_documents({"id": {"$regex": "^disc-"}})
    if count == 0:
        await db.discounts.delete_many({})
        await db.discounts.insert_many(SAMPLE_DISCOUNTS)


async def seed_admin_if_empty() -> None:
    admin_email = "admin@arcloom.com"
    existing_admin = await db.admin_users.find_one({"email": admin_email}, {"_id": 0})
    if not existing_admin:
        await db.admin_users.insert_one(
            {
                "id": f"admin-{uuid.uuid4().hex[:10]}",
                "email": admin_email,
                "password_hash": pwd_context.hash("Admin@123"),
                "role": "super_admin",
                "created_at": _iso_now(),
            }
        )


def _as_iso_utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _get_product_by_id(product_id: str) -> Optional[dict]:
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        return None
    return _normalize_product(product)


async def _build_cart_response(cart_id: str) -> CartResponse:
    cart_doc = await db.carts.find_one({"cart_id": cart_id}, {"_id": 0})
    if not cart_doc:
        return CartResponse(cart_id=cart_id, items=[], subtotal=0.0, total_items=0)

    product_ids = [item["product_id"] for item in cart_doc.get("items", [])]
    if not product_ids:
        return CartResponse(cart_id=cart_id, items=[], subtotal=0.0, total_items=0)

    product_docs = await db.products.find({"id": {"$in": product_ids}}, {"_id": 0}).to_list(100)
    product_map = {product["id"]: product for product in product_docs}

    cart_items: List[CartItemResponse] = []
    subtotal = 0.0
    total_items = 0
    for item in cart_doc.get("items", []):
        product = product_map.get(item["product_id"])
        if not product:
            continue
        normalized_product = _normalize_product(product)
        quantity = int(item["quantity"])
        unit_price = _compute_effective_price(
            float(normalized_product["price"]), float(normalized_product.get("discount_percent", 0.0))
        )
        line_total = round(unit_price * quantity, 2)
        subtotal += line_total
        total_items += quantity
        cart_items.append(
            CartItemResponse(
                product=Product(**normalized_product),
                quantity=quantity,
                unit_price=unit_price,
                line_total=line_total,
            )
        )

    return CartResponse(
        cart_id=cart_id,
        items=cart_items,
        subtotal=round(subtotal, 2),
        total_items=total_items,
    )

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "ArcLoom API is running"}


@api_router.get("/products", response_model=ProductListResponse)
async def list_products(
    category: Optional[str] = None,
    occasion: Optional[str] = None,
    featured: Optional[bool] = None,
    collection_id: Optional[str] = None,
):
    filters = {}
    if category:
        filters["category"] = category
    if occasion:
        filters["occasion"] = occasion
    if featured is not None:
        filters["featured"] = featured
    if collection_id:
        filters["collection_ids"] = collection_id

    products = await db.products.find(filters, {"_id": 0}).to_list(200)
    return ProductListResponse(products=[Product(**_normalize_product(product)) for product in products], total=len(products))


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await _get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return Product(**_normalize_product(product))


@api_router.get("/collections", response_model=List[Collection])
async def get_collections():
    collections = await db.collections.find({}, {"_id": 0}).to_list(100)
    return [Collection(**collection) for collection in collections]


@api_router.get("/filters", response_model=FilterResponse)
async def get_filters():
    products = await db.products.find({}, {"_id": 0, "category": 1, "occasion": 1}).to_list(500)
    collections = await db.collections.find({}, {"_id": 0, "name": 1}).to_list(200)
    categories = sorted({product["category"] for product in products})
    occasions = sorted({product["occasion"] for product in products})
    collection_names = sorted({collection["name"] for collection in collections})
    return FilterResponse(categories=categories, occasions=occasions, collections=collection_names)


@api_router.get("/cart/{cart_id}", response_model=CartResponse)
async def get_cart(cart_id: str):
    return await _build_cart_response(cart_id)


@api_router.post("/cart/{cart_id}/items", response_model=CartResponse)
async def add_item_to_cart(cart_id: str, payload: ProductInCart):
    product = await _get_product_by_id(payload.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    cart_doc = await db.carts.find_one({"cart_id": cart_id}, {"_id": 0})
    now_iso = _as_iso_utc_now()

    if not cart_doc:
        await db.carts.insert_one(
            {
                "cart_id": cart_id,
                "items": [{"product_id": payload.product_id, "quantity": payload.quantity}],
                "updated_at": now_iso,
            }
        )
    else:
        items = cart_doc.get("items", [])
        found = False
        for item in items:
            if item["product_id"] == payload.product_id:
                item["quantity"] += payload.quantity
                found = True
                break
        if not found:
            items.append({"product_id": payload.product_id, "quantity": payload.quantity})

        await db.carts.update_one(
            {"cart_id": cart_id},
            {"$set": {"items": items, "updated_at": now_iso}},
        )

    return await _build_cart_response(cart_id)


@api_router.put("/cart/{cart_id}/items/{product_id}", response_model=CartResponse)
async def update_cart_item(cart_id: str, product_id: str, payload: CartUpdateRequest):
    cart_doc = await db.carts.find_one({"cart_id": cart_id}, {"_id": 0})
    if not cart_doc:
        raise HTTPException(status_code=404, detail="Cart not found")

    items = cart_doc.get("items", [])
    item_exists = False
    for item in items:
        if item["product_id"] == product_id:
            item["quantity"] = payload.quantity
            item_exists = True
            break

    if not item_exists:
        raise HTTPException(status_code=404, detail="Item not found in cart")

    await db.carts.update_one(
        {"cart_id": cart_id},
        {"$set": {"items": items, "updated_at": _as_iso_utc_now()}},
    )
    return await _build_cart_response(cart_id)


@api_router.delete("/cart/{cart_id}/items/{product_id}", response_model=CartResponse)
async def remove_cart_item(cart_id: str, product_id: str):
    cart_doc = await db.carts.find_one({"cart_id": cart_id}, {"_id": 0})
    if not cart_doc:
        return CartResponse(cart_id=cart_id, items=[], subtotal=0.0, total_items=0)

    filtered_items = [item for item in cart_doc.get("items", []) if item["product_id"] != product_id]
    await db.carts.update_one(
        {"cart_id": cart_id},
        {"$set": {"items": filtered_items, "updated_at": _as_iso_utc_now()}},
    )
    return await _build_cart_response(cart_id)


@api_router.post("/checkout", response_model=OrderConfirmation)
async def checkout(payload: CheckoutRequest):
    cart = await _build_cart_response(payload.cart_id)
    if len(cart.items) == 0:
        raise HTTPException(status_code=400, detail="Cart is empty")

    order_id = f"ORD-{uuid.uuid4().hex[:10].upper()}"
    created_at = _as_iso_utc_now()
    order_items: List[dict] = []
    for item in cart.items:
        order_items.append(
            {
                "product_id": item.product.id,
                "product_name": item.product.name,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "line_total": item.line_total,
            }
        )

    payment_status = "pending" if payload.payment_method == "razorpay_pending" else "cod_pending"

    await db.orders.insert_one(
        {
            "order_id": order_id,
            "status": "placed",
            "payment_status": payment_status,
            "created_at": created_at,
            "customer_name": payload.full_name,
            "email": payload.email,
            "phone": payload.phone,
            "address_line": payload.address_line,
            "city": payload.city,
            "state": payload.state,
            "postal_code": payload.postal_code,
            "payment_method": payload.payment_method,
            "notes": payload.notes,
            "subtotal": cart.subtotal,
            "items": order_items,
        }
    )

    await db.carts.update_one(
        {"cart_id": payload.cart_id},
        {"$set": {"items": [], "updated_at": created_at}},
        upsert=True,
    )

    return OrderConfirmation(
        order_id=order_id,
        status="placed",
        payment_status=payment_status,
        created_at=created_at,
        customer_name=payload.full_name,
        subtotal=cart.subtotal,
        items=[OrderItem(**item) for item in order_items],
    )


@api_router.post("/inquiries")
async def create_inquiry(payload: InquiryCreate):
    inquiry = {
        "id": f"inq-{uuid.uuid4().hex[:10]}",
        "name": payload.name,
        "email": payload.email,
        "phone": payload.phone,
        "message": payload.message,
        "created_at": _iso_now(),
    }
    await db.inquiries.insert_one(inquiry)
    return {"success": True, "inquiry_id": inquiry["id"]}


@api_router.post("/newsletter")
async def create_newsletter_subscription(payload: NewsletterCreate):
    existing = await db.newsletter_subscribers.find_one({"email": payload.email}, {"_id": 0})
    if existing:
        return {"success": True, "message": "Already subscribed"}

    subscriber = {
        "id": f"sub-{uuid.uuid4().hex[:10]}",
        "email": payload.email,
        "created_at": _iso_now(),
    }
    await db.newsletter_subscribers.insert_one(subscriber)
    return {"success": True, "subscriber_id": subscriber["id"]}


@api_router.post("/analytics/events")
async def track_analytics_event(payload: AnalyticsEventCreate):
    event = {
        "id": f"evt-{uuid.uuid4().hex[:12]}",
        "session_id": payload.session_id,
        "path": payload.path,
        "event_type": payload.event_type,
        "value": payload.value,
        "created_at": _iso_now(),
    }
    await db.analytics_events.insert_one(event)
    return {"success": True}


@api_router.post("/admin/login", response_model=AdminLoginResponse)
async def admin_login(payload: AdminLoginRequest):
    admin = await db.admin_users.find_one({"email": payload.email}, {"_id": 0})
    if not admin or not pwd_context.verify(payload.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = _create_access_token(admin_email=payload.email)
    return AdminLoginResponse(token=token, admin_email=payload.email)


@api_router.get("/admin/metrics", response_model=AdminMetricsResponse)
async def get_admin_metrics(_: dict = Depends(_get_current_admin)):
    total_products = await db.products.count_documents({})
    total_collections = await db.collections.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_visits = await db.analytics_events.count_documents({"event_type": "page_view"})
    total_inquiries = await db.inquiries.count_documents({})
    total_subscribers = await db.newsletter_subscribers.count_documents({})
    active_discounts = await db.discounts.count_documents({"active": True})

    revenue_cursor = db.orders.aggregate(
        [{"$group": {"_id": None, "total_revenue": {"$sum": "$subtotal"}}}]
    )
    revenue_result = await revenue_cursor.to_list(1)
    total_revenue = float(revenue_result[0]["total_revenue"]) if revenue_result else 0.0

    unique_sessions = len(await db.analytics_events.distinct("session_id"))

    return AdminMetricsResponse(
        total_products=total_products,
        total_collections=total_collections,
        total_orders=total_orders,
        total_revenue=round(total_revenue, 2),
        total_visits=total_visits,
        unique_sessions=unique_sessions,
        total_inquiries=total_inquiries,
        total_subscribers=total_subscribers,
        active_discounts=active_discounts,
    )


@api_router.get("/admin/products", response_model=ProductListResponse)
async def admin_get_products(_: dict = Depends(_get_current_admin)):
    products = await db.products.find({}, {"_id": 0}).to_list(300)
    normalized = [Product(**_normalize_product(product)) for product in products]
    return ProductListResponse(products=normalized, total=len(normalized))


@api_router.post("/admin/products", response_model=Product)
async def admin_create_product(payload: ProductAdminCreate, _: dict = Depends(_get_current_admin)):
    product_id = f"prd-{uuid.uuid4().hex[:10]}"
    product_doc = {
        "id": product_id,
        **payload.model_dump(),
        "created_at": _iso_now(),
    }
    await db.products.insert_one(product_doc)
    return Product(**_normalize_product(product_doc))


@api_router.put("/admin/products/{product_id}", response_model=Product)
async def admin_update_product(product_id: str, payload: ProductAdminUpdate, _: dict = Depends(_get_current_admin)):
    update_data = {key: value for key, value in payload.model_dump().items() if value is not None}
    if not update_data:
        existing = await _get_product_by_id(product_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")
        return Product(**_normalize_product(existing))

    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")

    product = await _get_product_by_id(product_id)
    return Product(**_normalize_product(product))


@api_router.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, _: dict = Depends(_get_current_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"success": True}


@api_router.get("/admin/collections", response_model=List[Collection])
async def admin_get_collections(_: dict = Depends(_get_current_admin)):
    collections = await db.collections.find({}, {"_id": 0}).to_list(100)
    return [Collection(**collection) for collection in collections]


@api_router.post("/admin/collections", response_model=Collection)
async def admin_create_collection(payload: CollectionCreate, _: dict = Depends(_get_current_admin)):
    collection_doc = {
        "id": f"col-{uuid.uuid4().hex[:10]}",
        **payload.model_dump(),
        "created_at": _iso_now(),
    }
    await db.collections.insert_one(collection_doc)
    return Collection(**collection_doc)


@api_router.put("/admin/collections/{collection_id}", response_model=Collection)
async def admin_update_collection(collection_id: str, payload: CollectionUpdate, _: dict = Depends(_get_current_admin)):
    update_data = {key: value for key, value in payload.model_dump().items() if value is not None}
    result = await db.collections.update_one({"id": collection_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Collection not found")
    collection = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    return Collection(**collection)


@api_router.delete("/admin/collections/{collection_id}")
async def admin_delete_collection(collection_id: str, _: dict = Depends(_get_current_admin)):
    result = await db.collections.delete_one({"id": collection_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Collection not found")
    await db.products.update_many({}, {"$pull": {"collection_ids": collection_id}})
    return {"success": True}


@api_router.get("/admin/discounts", response_model=List[Discount])
async def admin_get_discounts(_: dict = Depends(_get_current_admin)):
    discounts = await db.discounts.find({}, {"_id": 0}).to_list(200)
    return [Discount(**discount) for discount in discounts]


@api_router.post("/admin/discounts", response_model=Discount)
async def admin_create_discount(payload: DiscountCreate, _: dict = Depends(_get_current_admin)):
    discount_doc = {"id": f"disc-{uuid.uuid4().hex[:10]}", **payload.model_dump()}
    await db.discounts.insert_one(discount_doc)
    return Discount(**discount_doc)


@api_router.put("/admin/discounts/{discount_id}", response_model=Discount)
async def admin_update_discount(discount_id: str, payload: DiscountUpdate, _: dict = Depends(_get_current_admin)):
    update_data = {key: value for key, value in payload.model_dump().items() if value is not None}
    result = await db.discounts.update_one({"id": discount_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Discount not found")
    discount = await db.discounts.find_one({"id": discount_id}, {"_id": 0})
    return Discount(**discount)


@api_router.delete("/admin/discounts/{discount_id}")
async def admin_delete_discount(discount_id: str, _: dict = Depends(_get_current_admin)):
    result = await db.discounts.delete_one({"id": discount_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Discount not found")
    return {"success": True}


@api_router.get("/admin/orders", response_model=List[OrderAdminRecord])
async def admin_get_orders(_: dict = Depends(_get_current_admin)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [
        OrderAdminRecord(
            order_id=order["order_id"],
            customer_name=order["customer_name"],
            email=order["email"],
            subtotal=round(float(order["subtotal"]), 2),
            payment_status=order.get("payment_status", "unknown"),
            status=order.get("status", "placed"),
            created_at=order.get("created_at", _iso_now()),
        )
        for order in orders
    ]


@api_router.get("/admin/user-data", response_model=AdminUserDataResponse)
async def admin_get_user_data(_: dict = Depends(_get_current_admin)):
    inquiries = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(300)
    subscribers = await db.newsletter_subscribers.find({}, {"_id": 0}).sort("created_at", -1).to_list(300)
    return AdminUserDataResponse(inquiries=inquiries, subscribers=subscribers)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_seed_products():
    await seed_collections_if_empty()
    await seed_products_if_empty()
    await seed_discounts_if_empty()
    await seed_admin_if_empty()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()