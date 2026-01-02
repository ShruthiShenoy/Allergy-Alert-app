from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

sos_bp = Blueprint("sos", __name__)

@sos_bp.route("/send", methods=["POST"])
def send_sos():
    try:
        data = request.get_json()

        if not data or "user_id" not in data:
            return jsonify({
                "success": False,
                "message": "user_id is required"
            }), 400

        sos_data = {
            "user_id": data["user_id"],
            "message": "Emergency SOS triggered",
            "status": "sent",
            "timestamp": datetime.utcnow()
        }

        db.collection("sos_logs").add(sos_data)

        return jsonify({
            "success": True,
            "message": "SOS sent successfully"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
