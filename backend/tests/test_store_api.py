"""API regression for storefront, checkout, admin CMS, and analytics integrations."""

import os
import uuid

import pytest
import requests
from dotenv import load_dotenv


load_dotenv("/app/frontend/.env")
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")


@pytest.fixture(scope="session")
def api_base_url():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is not configured")
    return BASE_URL.rstrip("/")


@pytest.fixture
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture
def sample_product(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/products")
    assert response.status_code == 200
    payload = response.json()
    assert isinstance(payload.get("products"), list)
    assert len(payload["products"]) > 0
    return payload["products"][0]


@pytest.fixture
def admin_token(api_client, api_base_url):
    response = api_client.post(
        f"{api_base_url}/api/admin/login",
        json={"email": "admin@arcloom.com", "password": "Admin@123"},
    )
    if response.status_code != 200:
        pytest.skip("Admin login failed - skipping admin tests")
    data = response.json()
    assert isinstance(data.get("token"), str)
    return data["token"]


@pytest.fixture
def admin_client(api_client, admin_token):
    api_client.headers.update({"Authorization": f"Bearer {admin_token}"})
    return api_client


# Storefront and checkout module
def test_products_and_filters_work(api_client, api_base_url):
    products_response = api_client.get(f"{api_base_url}/api/products")
    assert products_response.status_code == 200
    products_data = products_response.json()
    assert products_data["total"] == len(products_data["products"])
    assert isinstance(products_data["products"][0]["id"], str)

    filters_response = api_client.get(f"{api_base_url}/api/filters")
    assert filters_response.status_code == 200
    filters_data = filters_response.json()
    assert isinstance(filters_data["categories"], list)
    assert isinstance(filters_data["occasions"], list)


def test_collection_filter_returns_matching_products(api_client, api_base_url):
    collections = api_client.get(f"{api_base_url}/api/collections")
    assert collections.status_code == 200
    collection_list = collections.json()
    assert len(collection_list) > 0

    collection_id = collection_list[0]["id"]
    products = api_client.get(f"{api_base_url}/api/products", params={"collection_id": collection_id})
    assert products.status_code == 200
    product_list = products.json()["products"]
    assert all(collection_id in item.get("collection_ids", []) for item in product_list)


def test_cart_update_remove_checkout_cod_flow(api_client, api_base_url, sample_product):
    cart_id = f"TEST-cart-{uuid.uuid4()}"
    add_response = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 1},
    )
    assert add_response.status_code == 200
    assert add_response.json()["total_items"] == 1

    update_response = api_client.put(
        f"{api_base_url}/api/cart/{cart_id}/items/{sample_product['id']}",
        json={"quantity": 2},
    )
    assert update_response.status_code == 200
    assert update_response.json()["items"][0]["quantity"] == 2

    checkout_payload = {
        "cart_id": cart_id,
        "full_name": "TEST Buyer",
        "email": "test.buyer@example.com",
        "phone": "9999999999",
        "address_line": "123 Test Street",
        "city": "Mumbai",
        "state": "Maharashtra",
        "postal_code": "400001",
        "payment_method": "cod",
        "notes": "deliver in evening",
    }
    checkout_response = api_client.post(f"{api_base_url}/api/checkout", json=checkout_payload)
    assert checkout_response.status_code == 200
    order = checkout_response.json()
    assert order["status"] == "placed"
    assert order["payment_status"] == "cod_pending"

    post_checkout_cart = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert post_checkout_cart.status_code == 200
    assert post_checkout_cart.json()["items"] == []


def test_cart_remove_item_persists(api_client, api_base_url, sample_product):
    cart_id = f"TEST-cart-{uuid.uuid4()}"
    add = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 1},
    )
    assert add.status_code == 200

    remove = api_client.delete(f"{api_base_url}/api/cart/{cart_id}/items/{sample_product['id']}")
    assert remove.status_code == 200
    assert remove.json()["total_items"] == 0


def test_checkout_rejects_empty_cart(api_client, api_base_url):
    cart_id = f"TEST-cart-{uuid.uuid4()}"
    payload = {
        "cart_id": cart_id,
        "full_name": "TEST Empty Cart",
        "email": "empty@example.com",
        "phone": "8888888888",
        "address_line": "456 Empty Road",
        "city": "Delhi",
        "state": "Delhi",
        "postal_code": "110001",
        "payment_method": "cod",
    }
    response = api_client.post(f"{api_base_url}/api/checkout", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Cart is empty"


# Admin module
def test_admin_login_success(api_client, api_base_url):
    response = api_client.post(
        f"{api_base_url}/api/admin/login",
        json={"email": "admin@arcloom.com", "password": "Admin@123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["admin_email"] == "admin@arcloom.com"
    assert isinstance(data["token"], str)


def test_admin_tabs_endpoints_accessible(admin_client, api_base_url):
    metrics = admin_client.get(f"{api_base_url}/api/admin/metrics")
    products = admin_client.get(f"{api_base_url}/api/admin/products")
    collections = admin_client.get(f"{api_base_url}/api/admin/collections")
    discounts = admin_client.get(f"{api_base_url}/api/admin/discounts")
    orders = admin_client.get(f"{api_base_url}/api/admin/orders")
    users = admin_client.get(f"{api_base_url}/api/admin/user-data")

    assert metrics.status_code == 200
    assert products.status_code == 200
    assert collections.status_code == 200
    assert discounts.status_code == 200
    assert orders.status_code == 200
    assert users.status_code == 200
    assert isinstance(metrics.json().get("total_products"), int)


def test_admin_create_update_delete_product(admin_client, api_base_url):
    create_payload = {
        "name": "TEST Product",
        "description": "TEST Description",
        "category": "Sarees",
        "occasion": "Wedding",
        "material": "Silk",
        "dimensions": "6.2m drape",
        "care_instructions": "Dry clean only",
        "price": 5000,
        "discount_percent": 0,
        "stock": 5,
        "image_url": "https://images.unsplash.com/photo-1651132151155-15f37e808f52",
        "video_url": "",
        "collection_ids": [],
        "featured": False,
    }
    create = admin_client.post(f"{api_base_url}/api/admin/products", json=create_payload)
    assert create.status_code == 200
    created = create.json()
    product_id = created["id"]

    update = admin_client.put(
        f"{api_base_url}/api/admin/products/{product_id}",
        json={"price": 6000, "stock": 9, "discount_percent": 12},
    )
    assert update.status_code == 200
    updated = update.json()
    assert updated["price"] == 6000
    assert updated["stock"] == 9
    assert updated["discount_percent"] == 12

    listing = admin_client.get(f"{api_base_url}/api/admin/products")
    assert listing.status_code == 200
    fetched = next((p for p in listing.json()["products"] if p["id"] == product_id), None)
    assert fetched is not None
    assert fetched["price"] == 6000

    delete = admin_client.delete(f"{api_base_url}/api/admin/products/{product_id}")
    assert delete.status_code == 200
    assert delete.json()["success"] is True


def test_admin_create_delete_collection(admin_client, api_base_url):
    unique = uuid.uuid4().hex[:8]
    payload = {
        "name": f"TEST Collection {unique}",
        "slug": f"test-collection-{unique}",
        "description": "TEST collection description",
        "banner_image": "https://images.unsplash.com/photo-1737515046615-effce40918e2",
        "featured": False,
    }
    create = admin_client.post(f"{api_base_url}/api/admin/collections", json=payload)
    assert create.status_code == 200
    created = create.json()
    collection_id = created["id"]
    assert created["slug"] == payload["slug"]

    listing = admin_client.get(f"{api_base_url}/api/admin/collections")
    assert listing.status_code == 200
    assert any(c["id"] == collection_id for c in listing.json())

    delete = admin_client.delete(f"{api_base_url}/api/admin/collections/{collection_id}")
    assert delete.status_code == 200
    assert delete.json()["success"] is True


# Inquiry/newsletter/analytics module
def test_newsletter_and_inquiry_visible_in_admin_user_data(api_client, admin_client, api_base_url):
    unique = uuid.uuid4().hex[:8]
    email = f"test_{unique}@example.com"

    newsletter = api_client.post(f"{api_base_url}/api/newsletter", json={"email": email})
    assert newsletter.status_code == 200
    assert newsletter.json()["success"] is True

    inquiry = api_client.post(
        f"{api_base_url}/api/inquiries",
        json={
            "name": "TEST Visitor",
            "email": email,
            "phone": "9999999999",
            "message": f"TEST inquiry {unique}",
        },
    )
    assert inquiry.status_code == 200
    assert inquiry.json()["success"] is True

    user_data = admin_client.get(f"{api_base_url}/api/admin/user-data")
    assert user_data.status_code == 200
    data = user_data.json()
    assert any(sub.get("email") == email for sub in data.get("subscribers", []))
    assert any(inq.get("email") == email for inq in data.get("inquiries", []))


def test_analytics_event_and_metrics(api_client, admin_client, api_base_url):
    session_id = f"TEST-session-{uuid.uuid4()}"
    event = api_client.post(
        f"{api_base_url}/api/analytics/events",
        json={
            "session_id": session_id,
            "path": "/collections",
            "event_type": "page_view",
            "value": 0,
        },
    )
    assert event.status_code == 200
    assert event.json()["success"] is True

    metrics = admin_client.get(f"{api_base_url}/api/admin/metrics")
    assert metrics.status_code == 200
    data = metrics.json()
    assert isinstance(data.get("total_visits"), int)
    assert isinstance(data.get("unique_sessions"), int)
