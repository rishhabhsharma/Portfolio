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
        "id": "p-silver-jhumka-1",
        "name": "Moonlace Jhumka",
        "description": "Handcrafted oxidized silver jhumkas with filigree floral detailing.",
        "category": "Earrings",
        "occasion": "Wedding",
        "material": "925 Silver",
        "dimensions": "Length 5.2 cm",
        "care_instructions": "Store dry and wipe with soft cloth after use.",
        "price": 2499.0,
        "stock": 12,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1699894717165-f23fe4ab9356?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHw0fHxzaWx2ZXIlMjBlYXJyaW5ncyUyMGluZGlhbiUyMHN0eWxlJTIwd2hpdGUlMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MzY4Nzc4MXww&ixlib=rb-4.1.0&q=85",
    },
    {
        "id": "p-silver-necklace-1",
        "name": "Riva Temple Choker",
        "description": "Statement temple-style silver choker inspired by vintage Indian motifs.",
        "category": "Necklaces",
        "occasion": "Festive",
        "material": "925 Silver",
        "dimensions": "Adjustable, 32-38 cm",
        "care_instructions": "Avoid perfume contact and store in anti-tarnish pouch.",
        "price": 4699.0,
        "stock": 8,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1718312267215-58bbba315a15?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzOTB8MHwxfHNlYXJjaHw0fHxveGlkaXplZCUyMHNpbHZlciUyMG5lY2tsYWNlJTIwaW5kaWFuJTIwamV3ZWxsZXJ5JTIwd2hpdGUlMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MzY4Nzc5NXww&ixlib=rb-4.1.0&q=85",
    },
    {
        "id": "p-silver-ring-1",
        "name": "Aster Mirror Ring",
        "description": "Minimal silver ring with mirror-polished centerpiece and artisan edging.",
        "category": "Rings",
        "occasion": "Daily Wear",
        "material": "925 Silver",
        "dimensions": "Sizes 6-10",
        "care_instructions": "Keep away from moisture and harsh chemicals.",
        "price": 1599.0,
        "stock": 30,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1624588057318-5f1b2eb81012?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwxfHxqZXdlbGxlcnklMjBhcnRpc2FuJTIwaGFuZHMlMjB3b3JraW5nJTIwc2lsdmVyfGVufDB8fHx8MTc3MzY4Nzc4Mnww&ixlib=rb-4.1.0&q=85",
    },
    {
        "id": "p-silver-anklet-1",
        "name": "Nura Ghungroo Anklet",
        "description": "Pair of delicate silver anklets finished with subtle ghungroo accents.",
        "category": "Anklets",
        "occasion": "Gifting",
        "material": "925 Silver",
        "dimensions": "Length 24 cm",
        "care_instructions": "Wipe dry after each wear.",
        "price": 1999.0,
        "stock": 14,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1708535273309-cc9d3e1245ee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwyfHxpbmRpYW4lMjBzaWx2ZXIlMjBqZXdlbGxlcnl8ZW58MHx8fHwxNzczNjg4NTQ4fDA&ixlib=rb-4.1.0&q=85",
    },
    {
        "id": "p-silver-bracelet-1",
        "name": "Ziya Cuff Bracelet",
        "description": "Open cuff silver bracelet with hand-etched geometric detailing.",
        "category": "Bracelets",
        "occasion": "Office Wear",
        "material": "925 Silver",
        "dimensions": "Adjustable fit",
        "care_instructions": "Store separately to avoid scratches.",
        "price": 2799.0,
        "stock": 16,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1619119069152-a2b331eb392a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwzfHxzaWx2ZXIlMjBicmFjZWxldHxlbnwwfHx8fDE3NzM2ODg1ODJ8MA&ixlib=rb-4.1.0&q=85",
    },
    {
        "id": "p-silver-earring-2",
        "name": "Tarini Lotus Studs",
        "description": "Lotus-inspired silver studs for a modern festive look.",
        "category": "Earrings",
        "occasion": "Festive",
        "material": "925 Silver",
        "dimensions": "Diameter 1.9 cm",
        "care_instructions": "Polish gently with microfiber cloth.",
        "price": 1399.0,
        "stock": 20,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1619994403073-2cec5a9ea95d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHw0fHxzaWx2ZXIlMjBlYXJyaW5nc3xlbnwwfHx8fDE3NzM2ODg2MDF8MA&ixlib=rb-4.1.0&q=85",
    },
]


async def seed_products_if_empty() -> None:
    existing_count = await db.products.count_documents({})
    if existing_count == 0:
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
    return {"message": "Lumina Silver API is running"}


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