import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models.client import Client
from models.note import Note

clients_bp = Blueprint('clients_api', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@clients_bp.route('/api/clients', methods=['GET'])
def get_clients():
    try:
        search = request.args.get('search', '').strip()
        status = request.args.get('status', '').strip()
        clients = Client.get_all(
            search=search if search else None,
            status=status if status else None
        )
        return jsonify({"success": True, "data": clients, "count": len(clients)})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@clients_bp.route('/api/clients/<int:client_id>', methods=['GET'])
def get_client(client_id):
    try:
        client = Client.get_by_id(client_id)
        if not client:
            return jsonify({"success": False, "error": "Client not found"}), 404
        return jsonify({"success": True, "data": client})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@clients_bp.route('/api/clients', methods=['POST'])
def create_client():
    try:
        # Handle multipart form data (for logo upload)
        if request.content_type and 'multipart/form-data' in request.content_type:
            data = {
                'brand_name': request.form.get('brand_name', ''),
                'phone': request.form.get('phone', ''),
                'email': request.form.get('email', ''),
                'assigned_employee': request.form.get('assigned_employee', ''),
                'status': request.form.get('status', 'Active'),
                'brand_logo': ''
            }
            # Handle file upload
            if 'brand_logo' in request.files:
                file = request.files['brand_logo']
                if file and file.filename and allowed_file(file.filename):
                    filename = secure_filename(file.filename)
                    # Add UUID to prevent conflicts
                    unique_name = f"{uuid.uuid4().hex}_{filename}"
                    upload_folder = current_app.config.get('UPLOAD_FOLDER', 'static/uploads')
                    os.makedirs(upload_folder, exist_ok=True)
                    file.save(os.path.join(upload_folder, unique_name))
                    data['brand_logo'] = f'/static/uploads/{unique_name}'
        else:
            data = request.json or {}

        if not data.get('brand_name') or not data.get('phone'):
            return jsonify({"success": False, "error": "Brand name and phone are required"}), 400

        new_client = Client.create(data)
        return jsonify({"success": True, "data": new_client}), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@clients_bp.route('/api/clients/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    try:
        data = request.json
        client = Client.update(client_id, data)
        if not client:
            return jsonify({"success": False, "error": "Client not found"}), 404
        return jsonify({"success": True, "data": client})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@clients_bp.route('/api/clients/<int:client_id>/notes', methods=['GET'])
def get_client_notes(client_id):
    try:
        notes = Note.get_by_entity('client', client_id)
        return jsonify({"success": True, "data": notes})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@clients_bp.route('/api/clients/<int:client_id>/notes', methods=['POST'])
def add_client_note(client_id):
    try:
        data = request.json
        note_text = data.get('note_text', '').strip()
        if not note_text:
            return jsonify({"success": False, "error": "Note text is required"}), 400
        note = Note.create('client', client_id, note_text)
        return jsonify({"success": True, "data": note}), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
