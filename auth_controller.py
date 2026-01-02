from flask import Blueprint, request, jsonify
from functools import wraps
import re
from firebase_admin import auth as admin_auth
from firebase import db
from datetime import datetime

auth_bp = Blueprint('auth', __name__, url_prefix='/auth')

def validate_email(email):
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token missing'}), 401
        try:
            decoded = admin_auth.verify_id_token(token.replace('Bearer ', ''))
            request.user_id = decoded['uid']
            return f(*args, **kwargs)
        except:
            return jsonify({'error': 'Invalid token'}), 401
    return decorated

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        name = data.get('name', '')

        if not validate_email(email):
            return jsonify({'error': 'Invalid email'}), 400
        
        if len(password) < 6:
            return jsonify({'error': 'Password must be 6+ chars'}), 400

        # 1. Create Firebase AUTH user
        user = admin_auth.create_user(
            email=email,
            password=password,
            display_name=name
        )
        
        # 2. Create Firestore user document (for UserInfo screen)
        user_data = {
            "firebase_uid": user.uid,  # Link to Firebase auth
            "name": name,
            "email": email,
            "gender": "",
            "dob": "",
            "phone": "",
            "createdAt": datetime.utcnow()
        }
        
        # Save to Firestore users collection
        doc_ref = db.collection("users").add(user_data)
        
        return jsonify({
            'success': True,
            'userId': doc_ref[1].id,  # ← Firestore document ID (for /user/<id>)
            'firebaseUid': user.uid,   # ← Firebase auth ID
            'email': user.email,
            'message': 'Registration successful'
        }), 201

    except admin_auth.EmailAlreadyExistsError:
        return jsonify({'error': 'Email already exists'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        
        if not validate_email(email):
            return jsonify({'error': 'Invalid email'}), 400
        
        # Find user in Firestore by email
        users = db.collection("users").where("email", "==", email).limit(1).stream()
        for doc in users:
            user_data = doc.to_dict()
            return jsonify({
                'success': True,
                'userId': doc.id,  # ← Firestore document ID (SAME as register!)
                'email': email,
                'message': 'Login successful'
            }), 200
        
        return jsonify({
            'error': 'User not found. Please register first'
        }), 404
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
