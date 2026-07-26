from flask import Blueprint, request, jsonify, send_file
from models.quotation import Quotation
from utils.pdf_generator import generate_quotation_pdf

quotations_bp = Blueprint('quotations_api', __name__)


@quotations_bp.route('/api/quotations', methods=['POST'])
def create_quotation():
    try:
        data = request.json
        lead_id = data.get('lead_id')
        items = data.get('items', [])
        if not lead_id or not items:
            return jsonify({"success": False, "error": "Lead ID and items are required"}), 400
        quotation = Quotation.create(lead_id, items)
        return jsonify({"success": True, "data": quotation}), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@quotations_bp.route('/api/quotations/<int:quotation_id>/pdf', methods=['GET'])
def get_quotation_pdf(quotation_id):
    try:
        quotation = Quotation.get_by_id(quotation_id)
        if not quotation:
            return jsonify({"success": False, "error": "Quotation not found"}), 404
        pdf_buffer = generate_quotation_pdf(quotation)
        return send_file(
            pdf_buffer,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f'YKS_Quotation_{quotation_id}.pdf'
        )
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
