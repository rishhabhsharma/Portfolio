"""Core API regression tests for products, filters, cart, and checkout flows."""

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
def cart_id():
    return f"TEST-cart-{uuid.uuid4()}"


@pytest.fixture
def sample_product(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/products")
    assert response.status_code == 200
    payload = response.json()
    assert isinstance(payload.get("products"), list)
    assert len(payload["products"]) > 0
    return payload["products"][0]


def test_products_list_returns_valid_schema(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/products")
    assert response.status_code == 200

    data = response.json()
    assert isinstance(data.get("products"), list)
    assert isinstance(data.get("total"), int)
    assert data["total"] == len(data["products"])

    first = data["products"][0]
    assert isinstance(first["id"], str)
    assert isinstance(first["name"], str)
    assert isinstance(first["price"], (int, float))


def test_filters_endpoint_returns_categories_and_occasions(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/filters")
    assert response.status_code == 200

    data = response.json()
    assert isinstance(data.get("categories"), list)
    assert isinstance(data.get("occasions"), list)
    assert len(data["categories"]) > 0
    assert len(data["occasions"]) > 0


def test_products_filter_by_category_and_occasion(api_client, api_base_url):
    filters_response = api_client.get(f"{api_base_url}/api/filters")
    assert filters_response.status_code == 200
    filters_data = filters_response.json()

    category = filters_data["categories"][0]
    occasion = filters_data["occasions"][0]

    by_category = api_client.get(f"{api_base_url}/api/products", params={"category": category})
    assert by_category.status_code == 200
    category_data = by_category.json()
    assert all(item["category"] == category for item in category_data["products"])

    by_occasion = api_client.get(f"{api_base_url}/api/products", params={"occasion": occasion})
    assert by_occasion.status_code == 200
    occasion_data = by_occasion.json()
    assert all(item["occasion"] == occasion for item in occasion_data["products"])


def test_product_detail_returns_matching_product(api_client, api_base_url, sample_product):
    response = api_client.get(f"{api_base_url}/api/products/{sample_product['id']}")
    assert response.status_code == 200

    product = response.json()
    assert product["id"] == sample_product["id"]
    assert product["name"] == sample_product["name"]
    assert isinstance(product["price"], (int, float))


def test_product_detail_returns_404_for_invalid_id(api_client, api_base_url):
    response = api_client.get(f"{api_base_url}/api/products/TEST-invalid-product-id")
    assert response.status_code == 404
    data = response.json()
    assert data.get("detail") == "Product not found"


def test_cart_get_empty_then_add_item_and_verify(api_client, api_base_url, cart_id, sample_product):
    empty_response = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert empty_response.status_code == 200
    empty_data = empty_response.json()
    assert empty_data["cart_id"] == cart_id
    assert empty_data["total_items"] == 0
    assert empty_data["subtotal"] == 0

    add_response = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 2},
    )
    assert add_response.status_code == 200
    add_data = add_response.json()
    assert add_data["total_items"] == 2

    get_after_add = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert get_after_add.status_code == 200
    fetched = get_after_add.json()
    assert fetched["total_items"] == 2
    assert fetched["items"][0]["product"]["id"] == sample_product["id"]
    assert fetched["items"][0]["quantity"] == 2


def test_cart_update_quantity_persists(api_client, api_base_url, cart_id, sample_product):
    create = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 1},
    )
    assert create.status_code == 200

    update = api_client.put(
        f"{api_base_url}/api/cart/{cart_id}/items/{sample_product['id']}",
        json={"quantity": 3},
    )
    assert update.status_code == 200
    update_data = update.json()
    assert update_data["items"][0]["quantity"] == 3

    verify = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert verify.status_code == 200
    verify_data = verify.json()
    assert verify_data["items"][0]["quantity"] == 3


def test_cart_remove_item_persists(api_client, api_base_url, cart_id, sample_product):
    add = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 1},
    )
    assert add.status_code == 200

    remove = api_client.delete(f"{api_base_url}/api/cart/{cart_id}/items/{sample_product['id']}")
    assert remove.status_code == 200
    removed_data = remove.json()
    assert removed_data["total_items"] == 0

    verify = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert verify.status_code == 200
    verify_data = verify.json()
    assert verify_data["total_items"] == 0
    assert verify_data["items"] == []


def test_checkout_success_clears_cart_and_returns_order(api_client, api_base_url, cart_id, sample_product):
    add = api_client.post(
        f"{api_base_url}/api/cart/{cart_id}/items",
        json={"product_id": sample_product["id"], "quantity": 2},
    )
    assert add.status_code == 200

    checkout_payload = {
        "cart_id": cart_id,
        "full_name": "TEST User",
        "email": "test.user@example.com",
        "phone": "9999999999",
        "address_line": "123 Test Street",
        "city": "Mumbai",
        "state": "Maharashtra",
        "postal_code": "400001",
        "payment_method": "card",
        "card_last_four": "1234",
    }
    checkout = api_client.post(f"{api_base_url}/api/checkout", json=checkout_payload)
    assert checkout.status_code == 200
    order = checkout.json()
    assert order["status"] == "confirmed"
    assert order["customer_name"] == "TEST User"
    assert isinstance(order["items"], list)
    assert len(order["items"]) > 0

    cart_after = api_client.get(f"{api_base_url}/api/cart/{cart_id}")
    assert cart_after.status_code == 200
    cart_data = cart_after.json()
    assert cart_data["items"] == []
    assert cart_data["total_items"] == 0


def test_checkout_rejects_empty_cart(api_client, api_base_url, cart_id):
    payload = {
        "cart_id": cart_id,
        "full_name": "TEST Empty Cart",
        "email": "empty@example.com",
        "phone": "8888888888",
        "address_line": "456 Empty Road",
        "city": "Delhi",
        "state": "Delhi",
        "postal_code": "110001",
        "payment_method": "upi",
        "card_last_four": None,
    }
    response = api_client.post(f"{api_base_url}/api/checkout", json=payload)
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Cart is empty"
