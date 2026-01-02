from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

scan_bp = Blueprint("scan", __name__)

@scan_bp.route("/analyze", methods=["POST"])
def analyze_scan():
    """
    Expected JSON from frontend:
    {
        "user_id": "user_123",
        "product_name": "Oreo Biscuit",
        "ingredients_text": "Wheat flour, sugar, milk solids"
    }
    """

    data = request.json

    user_id = data.get("user_id")
    product_name = data.get("product_name")
    ingredients_text = data.get("ingredients_text")

    # -----------------------------
    # TEMPORARY DUMMY ALLERGEN LOGIC
    # -----------------------------
    detected_allergens = []

    if "milk" in ingredients_text.lower():
        detected_allergens.append("Milk")

    if "peanut" in ingredients_text.lower():
        detected_allergens.append("Peanut")

    # Decide risk level
    if detected_allergens:
        risk_level = "DANGER"
    else:
        risk_level = "SAFE"

    # -----------------------------
    # Save scan result to history
    # -----------------------------
    scan_record = {
        "user_id": user_id,
        "product_name": product_name,
        "ingredients_text": ingredients_text,
        "detected_allergens": detected_allergens,
        "risk_level": risk_level,
        "scanned_at": datetime.utcnow()
    }

    db.collection("history").add(scan_record)

    return jsonify({
        "success": True,
        "product_name": product_name,
        "risk_level": risk_level,
        "detected_allergens": detected_allergens
    })
