from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

user_bp = Blueprint("user_bp", __name__)

# -----------------------------
# CREATE USER
# -----------------------------
@user_bp.route("/create", methods=["POST"])
def create_user():
    try:
        data = request.json

        user_data = {
            "name": data.get("name"),
            "email": data.get("email"),
            "gender": data.get("gender"),
            "dob": data.get("dob"),
            "phone": data.get("phone"),
            "createdAt": datetime.utcnow()
        }

        # Add user to Firestore
        doc_ref = db.collection("users").add(user_data)

        return jsonify({
            "success": True,
            "message": "User created successfully",
            "user_id": doc_ref[1].id
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# -----------------------------
# GET USER BY ID
# -----------------------------
@user_bp.route("/<user_id>", methods=["GET"])
def get_user(user_id):
    try:
        doc = db.collection("users").document(user_id).get()

        if not doc.exists:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "user": doc.to_dict()
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
