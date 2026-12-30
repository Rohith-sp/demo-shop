import pytest

from app import app


@pytest.fixture
def client():
    return app.test_client()


def test_pages_load(client):
    assert client.get("/").status_code == 200
    assert client.get("/cart").status_code == 200


def test_products_filter_by_category(client):
    products = client.get("/api/products?category=Kitchen").get_json()
    assert [p["name"] for p in products] == ["Steel water bottle", "Ceramic mug"]


def test_order_is_priced_on_the_server(client):
    reply = client.post("/api/orders", json={"items": [{"id": 6, "quantity": 2, "price": 1}]})
    assert reply.status_code == 201
    assert reply.get_json()["total"] == 698


def test_sale_price_is_applied(client):
    shoes = client.get("/api/products?category=Footwear").get_json()[0]
    assert shoes["price"] == 2239


@pytest.mark.parametrize(
    "body", [{}, [], {"items": []}, {"items": [{"id": 99, "quantity": 1}]},
             {"items": [{"id": 1, "quantity": -1}]}, {"items": [{"id": [], "quantity": 1}]}],
)
def test_bad_orders_are_refused(client, body):
    assert client.post("/api/orders", json=body).status_code == 400
