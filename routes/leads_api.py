from flask import Blueprint, request, jsonify
from models.lead import Lead
from models.note import Note

leads_bp = Blueprint('leads_api', __name__)


@leads_bp.route('/api/leads', methods=['GET'])
def get_leads():
    try:
        label = request.args.get('label')
        leads = Lead.get_all(label_filter=label)
        return jsonify({"success": True, "data": leads, "count": len(leads)})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads/<int:lead_id>', methods=['GET'])
def get_lead(lead_id):
    try:
        lead = Lead.get_by_id(lead_id)
        if not lead:
            return jsonify({"success": False, "error": "Lead not found"}), 404
        return jsonify({"success": True, "data": lead})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads', methods=['POST'])
def create_lead():
    try:
        data = request.json
        if not data.get('client_name') or not data.get('phone'):
            return jsonify({"success": False, "error": "Client name and phone are required"}), 400
        new_lead = Lead.create(data)
        return jsonify({"success": True, "data": new_lead}), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads/<int:lead_id>', methods=['PUT'])
def update_lead(lead_id):
    try:
        data = request.json
        lead = Lead.update(lead_id, data)
        if not lead:
            return jsonify({"success": False, "error": "Lead not found"}), 404
        return jsonify({"success": True, "data": lead})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads/<int:lead_id>', methods=['DELETE'])
def delete_lead(lead_id):
    try:
        Lead.delete(lead_id)
        return jsonify({"success": True, "message": "Lead deleted successfully"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads/<int:lead_id>/notes', methods=['GET'])
def get_lead_notes(lead_id):
    try:
        notes = Note.get_by_entity('lead', lead_id)
        return jsonify({"success": True, "data": notes})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@leads_bp.route('/api/leads/<int:lead_id>/notes', methods=['POST'])
def add_lead_note(lead_id):
    try:
        data = request.json
        note_text = data.get('note_text', '').strip()
        if not note_text:
            return jsonify({"success": False, "error": "Note text is required"}), 400
        note = Note.create('lead', lead_id, note_text)
        return jsonify({"success": True, "data": note}), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
