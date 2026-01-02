from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

profile_bp = Blueprint("profile", __name__)

# ----------------------------- EXISTING SINGLE PROFILE (KEEP WORKING) -----------------------------
@profile_bp.route("/save/<user_id>", methods=["POST"])
def save_profile(user_id):
    try:
        data = request.json

        profile_data = {
            "emergency_contacts": data.get("emergency_contacts", []),
            "allergens": data.get("allergens", []),
            "medical_notes": data.get("medical_notes", ""),
            "updated_at": datetime.utcnow()
        }

        db.collection("profiles").document(user_id).set(profile_data)

        return jsonify({
            "success": True,
            "message": "Profile saved successfully"
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@profile_bp.route("/<user_id>", methods=["GET"])
def get_profile(user_id):
    try:
        doc = db.collection("profiles").document(user_id).get()

        if not doc.exists:
            return jsonify({
                "success": False,
                "message": "Profile not found"
            }), 404

        return jsonify({
            "success": True,
            "profile": doc.to_dict()
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ----------------------------- NEW MULTIPLE PROFILES ENDPOINTS -----------------------------
@profile_bp.route("/list/<userId>", methods=["GET"])
def list_profiles(userId):
    """Get all profiles for a user"""
    try:
        # Query both collections for backward compatibility
        profiles = []
        
        # New multiple profiles collection
        multiple_profiles = db.collection("user_profiles").where("userId", "==", userId).stream()
        for doc in multiple_profiles:
            data = doc.to_dict()
            profiles.append({
                "id": doc.id,
                "name": data.get("name", "Unnamed Profile"),
                "allergens": data.get("allergens", []),
                "type": "multiple"
            })
        
        # Single profile (backward compatibility)
        single_doc = db.collection("profiles").document(userId).get()
        if single_doc.exists:
            data = single_doc.to_dict()
            profiles.append({
                "id": userId,
                "name": data.get("name", "Main Profile"),
                "allergens": data.get("allergens", []),
                "emergency_contacts": data.get("emergency_contacts", []),
                "type": "single"
            })
        
        return jsonify({
            "success": True,
            "profiles": profiles
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@profile_bp.route("/save-multiple/<userId>", methods=["POST"])
def save_multiple_profile(userId):
    """Save new multiple profile"""
    try:
        data = request.json
        profile_data = {
            "userId": userId,
            "name": data.get("name", ""),
            "allergens": data.get("allergens", []),
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        doc_ref = db.collection("user_profiles").add(profile_data)
        
        return jsonify({
            "success": True,
            "profileId": doc_ref[1].id,
            "message": "Profile saved successfully"
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@profile_bp.route("/update-multiple/<profileId>/<userId>", methods=["PUT"])
def update_multiple_profile(profileId, userId):
    """Update existing multiple profile"""
    try:
        data = request.json
        db.collection("user_profiles").document(profileId).update({
            "name": data.get("name"),
            "allergens": data.get("allergens"),
            "updatedAt": datetime.utcnow()
        })
        return jsonify({
            "success": True,
            "message": "Profile updated successfully"
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
