from fastapi import FastAPI, APIRouter, HTTPException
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


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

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
    stock: int
    image_url: str
    featured: bool = False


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
    payment_method: Literal["card", "upi"]
    card_last_four: Optional[str] = None


class OrderItem(BaseModel):
    product_name: str
    quantity: int
    price: float
    line_total: float


class OrderConfirmation(BaseModel):
    order_id: str
    status: str
    created_at: str
    customer_name: str
    subtotal: float
    items: List[OrderItem]


class FilterResponse(BaseModel):
    categories: List[str]
    occasions: List[str]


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
        "stock": 12,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1737515046615-effce40918e2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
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
        "stock": 8,
        "featured": True,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/al9oq9uu_IMG_4622.PNG",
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
        "stock": 30,
        "featured": True,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/gq48ljyh_IMG_4624.PNG",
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
        "stock": 14,
        "featured": False,
        "image_url": "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/lxbon5cq_IMG_4625.PNG",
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
        "stock": 16,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1651132151155-15f37e808f52?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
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
        "stock": 20,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1749318104909-ee768bac4d7e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHw0fHxpbmRpYW4lMjBmYXNoaW9uJTIwbW9kZWwlMjBzYXJlZSUyMG1hcm9vbiUyMGdvbGQlMjBqZXdlbHJ5JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczNjg5NDAzfDA&ixlib=rb-4.1.0&q=85",
    },
]


async def seed_products_if_empty() -> None:
    existing_count = await db.products.count_documents({"id": {"$regex": "^arc-"}})
    if existing_count == 0:
        total_count = await db.products.count_documents({})
        if total_count > 0:
            await db.products.delete_many({})
        await db.products.insert_many(SAMPLE_PRODUCTS)


def _as_iso_utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _get_product_by_id(product_id: str) -> Optional[dict]:
    return await db.products.find_one({"id": product_id}, {"_id": 0})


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
        quantity = int(item["quantity"])
        line_total = round(float(product["price"]) * quantity, 2)
        subtotal += line_total
        total_items += quantity
        cart_items.append(
            CartItemResponse(product=Product(**product), quantity=quantity, line_total=line_total)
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
):
    filters = {}
    if category:
        filters["category"] = category
    if occasion:
        filters["occasion"] = occasion
    if featured is not None:
        filters["featured"] = featured

    products = await db.products.find(filters, {"_id": 0}).to_list(200)
    return ProductListResponse(products=[Product(**product) for product in products], total=len(products))


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await _get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return Product(**product)


@api_router.get("/filters", response_model=FilterResponse)
async def get_filters():
    products = await db.products.find({}, {"_id": 0, "category": 1, "occasion": 1}).to_list(500)
    categories = sorted({product["category"] for product in products})
    occasions = sorted({product["occasion"] for product in products})
    return FilterResponse(categories=categories, occasions=occasions)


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
                "product_name": item.product.name,
                "quantity": item.quantity,
                "price": item.product.price,
                "line_total": item.line_total,
            }
        )

    await db.orders.insert_one(
        {
            "order_id": order_id,
            "status": "confirmed",
            "created_at": created_at,
            "customer_name": payload.full_name,
            "email": payload.email,
            "phone": payload.phone,
            "address_line": payload.address_line,
            "city": payload.city,
            "state": payload.state,
            "postal_code": payload.postal_code,
            "payment_method": payload.payment_method,
            "card_last_four": payload.card_last_four,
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
        status="confirmed",
        created_at=created_at,
        customer_name=payload.full_name,
        subtotal=cart.subtotal,
        items=[OrderItem(**item) for item in order_items],
    )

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
    await seed_products_if_empty()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()