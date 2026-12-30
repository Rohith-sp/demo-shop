"""Demo Shop: a small online store."""

import json
import os
from pathlib import Path

import requests
import yaml
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

load_dotenv()

CURRENCY = os.getenv("CURRENCY", "INR")
RATES_URL = os.getenv("RATES_URL", "https://api.frankfurter.dev/v1/latest")
PRODUCTS = json.loads(Path(__file__).with_name("products.json").read_text(encoding="utf-8"))
SALE = yaml.safe_load(Path(__file__).with_name("sale.yaml").read_text(encoding="utf-8"))
for product in PRODUCTS:
    percent_off = SALE["percent_off"].get(product["category"], 0)
    product["price"] = round(product["price"] * (100 - percent_off) / 100)
BY_ID = {p["id"]: p for p in PRODUCTS}
MAX_QUANTITY = 20

app = Flask(__name__)


@app.get("/")
def home():
    categories = sorted({p["category"] for p in PRODUCTS})
    return render_template("index.html", categories=categories, currency=CURRENCY)


@app.get("/cart")
def cart():
    return render_template("cart.html", currency=CURRENCY)


@app.get("/api/products")
def list_products():
    category = request.args.get("category")
    return jsonify([p for p in PRODUCTS if not category or p["category"] == category])


@app.post("/api/orders")
def create_order():
    """Price an order on the server, so the browser cannot choose its own prices."""
    body = request.get_json(silent=True)
    items = body.get("items") if isinstance(body, dict) else None
    if not isinstance(items, list) or not items:
        return jsonify(error="The cart is empty."), 400
    total = 0
    for item in items:
        product_id = item.get("id") if isinstance(item, dict) else None
        quantity = item.get("quantity") if isinstance(item, dict) else None
        if type(product_id) is not int or product_id not in BY_ID:
            return jsonify(error="Unknown product."), 400
        if type(quantity) is not int or not 1 <= quantity <= MAX_QUANTITY:
            return jsonify(error=f"Quantity must be 1 to {MAX_QUANTITY}."), 400
        total += BY_ID[product_id]["price"] * quantity
    return jsonify(total=total, currency=CURRENCY), 201


@app.get("/api/rates")
def rates():
    """Today's exchange rates for the shop's currency."""
    try:
        reply = requests.get(
            RATES_URL, params={"base": CURRENCY, "symbols": "USD,EUR,GBP"}, timeout=5
        )
        reply.raise_for_status()
        return jsonify(reply.json()["rates"])
    except (requests.RequestException, ValueError, KeyError):
        return jsonify(error="Exchange rates are unavailable."), 503


if __name__ == "__main__":
    app.run(port=8080)
