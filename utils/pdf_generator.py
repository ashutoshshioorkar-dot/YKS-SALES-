import io
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT


def generate_quotation_pdf(quotation):
    """Generate a professional quotation PDF using ReportLab."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Title'],
        fontSize=24,
        textColor=colors.HexColor('#6366F1'),
        spaceAfter=6,
        alignment=TA_LEFT,
    )

    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#6B7280'),
        spaceAfter=20,
    )

    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=12,
        textColor=colors.HexColor('#111827'),
        spaceBefore=16,
        spaceAfter=8,
    )

    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#374151'),
    )

    right_style = ParagraphStyle(
        'RightAligned',
        parent=styles['Normal'],
        fontSize=10,
        alignment=TA_RIGHT,
        textColor=colors.HexColor('#374151'),
    )

    total_style = ParagraphStyle(
        'TotalStyle',
        parent=styles['Normal'],
        fontSize=14,
        alignment=TA_RIGHT,
        textColor=colors.HexColor('#6366F1'),
        fontName='Helvetica-Bold',
    )

    elements = []

    # Header
    elements.append(Paragraph('YKS Sales OS', title_style))
    elements.append(Paragraph('QUOTATION', subtitle_style))
    elements.append(Spacer(1, 4 * mm))

    # Quotation Info
    q_id = quotation.get('id', 'N/A')
    created = quotation.get('created_at', '')
    if isinstance(created, datetime):
        created = created.strftime('%d %b %Y, %I:%M %p')
    elif isinstance(created, str) and created:
        try:
            dt = datetime.fromisoformat(created)
            created = dt.strftime('%d %b %Y, %I:%M %p')
        except Exception:
            pass

    client_name = quotation.get('client_name', 'N/A')
    client_phone = quotation.get('client_phone', 'N/A')

    info_data = [
        ['Quotation #', str(q_id), 'Date', str(created)],
        ['Client', str(client_name), 'Phone', str(client_phone)],
    ]
    info_table = Table(info_data, colWidths=[70, 150, 50, 150])
    info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#6B7280')),
        ('TEXTCOLOR', (2, 0), (2, -1), colors.HexColor('#6B7280')),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#111827')),
        ('TEXTCOLOR', (3, 0), (3, -1), colors.HexColor('#111827')),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 8 * mm))

    # Items Table
    items = quotation.get('items', [])
    table_data = [['#', 'Product', 'Qty', 'Price (₹)', 'Subtotal (₹)']]
    for i, item in enumerate(items, 1):
        qty = item.get('quantity', 1)
        price = float(item.get('price', 0))
        subtotal = float(item.get('subtotal', qty * price))
        table_data.append([
            str(i),
            str(item.get('product_name', '')),
            str(qty),
            f'₹{price:,.2f}',
            f'₹{subtotal:,.2f}'
        ])

    col_widths = [30, 200, 50, 90, 90]
    items_table = Table(table_data, colWidths=col_widths)
    items_table.setStyle(TableStyle([
        # Header
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6366F1')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
        ('TOPPADDING', (0, 0), (-1, 0), 10),
        # Body
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
        ('TOPPADDING', (0, 1), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
        ('ALIGN', (2, 0), (-1, -1), 'CENTER'),
        ('ALIGN', (3, 1), (-1, -1), 'RIGHT'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F9FAFB')]),
    ]))
    elements.append(items_table)
    elements.append(Spacer(1, 6 * mm))

    # Grand Total
    grand_total = float(quotation.get('grand_total', 0))
    total_data = [
        ['', '', '', 'Subtotal:', f'₹{grand_total:,.2f}'],
        ['', '', '', 'Grand Total:', f'₹{grand_total:,.2f}'],
    ]
    total_table = Table(total_data, colWidths=col_widths)
    total_table.setStyle(TableStyle([
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('FONTNAME', (3, -1), (-1, -1), 'Helvetica-Bold'),
        ('TEXTCOLOR', (3, -1), (-1, -1), colors.HexColor('#6366F1')),
        ('FONTSIZE', (3, -1), (-1, -1), 12),
        ('ALIGN', (3, 0), (-1, -1), 'RIGHT'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LINEABOVE', (3, -1), (-1, -1), 1, colors.HexColor('#6366F1')),
    ]))
    elements.append(total_table)
    elements.append(Spacer(1, 16 * mm))

    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.HexColor('#9CA3AF'),
        alignment=TA_CENTER,
    )
    elements.append(Paragraph('Thank you for your business!', footer_style))
    elements.append(Paragraph('YKS Sales OS — Generated automatically', footer_style))

    doc.build(elements)
    buffer.seek(0)
    return buffer
