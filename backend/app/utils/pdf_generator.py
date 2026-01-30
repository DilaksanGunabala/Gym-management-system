"""
PDF Generation Utility for Invoices
"""
import os
from datetime import datetime
from typing import Optional
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session

from app.models.invoice import Invoice
from app.crud import invoice as crud_invoice


def generate_invoice_pdf(db: Session, invoice_id: int, output_dir: str = "invoices") -> Optional[str]:
    """
    Generate PDF for an invoice

    Args:
        db: Database session
        invoice_id: ID of the invoice
        output_dir: Directory to save the PDF (relative to backend)

    Returns:
        Path to the generated PDF file or None if failed
    """
    # Get invoice with all related data
    invoice = crud_invoice.get_invoice_by_id(db, invoice_id)
    if not invoice:
        return None

    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)

    # Generate filename
    filename = f"invoice_{invoice.invoice_number.replace('/', '_')}.pdf"
    filepath = os.path.join(output_dir, filename)

    # Create PDF
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a73e8'),
        spaceAfter=30,
        alignment=1  # Center
    )

    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#333333'),
        spaceAfter=12,
    )

    # Title
    title = Paragraph("INVOICE", title_style)
    story.append(title)
    story.append(Spacer(1, 0.2 * inch))

    # Invoice Details Header
    invoice_info = [
        ['Invoice Number:', invoice.invoice_number],
        ['Invoice Date:', invoice.invoice_date.strftime('%Y-%m-%d %H:%M')],
        ['Due Date:', invoice.due_date.strftime('%Y-%m-%d') if invoice.due_date else 'N/A'],
    ]

    invoice_table = Table(invoice_info, colWidths=[2 * inch, 3 * inch])
    invoice_table.setStyle(TableStyle([
        ('FONT', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONT', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(invoice_table)
    story.append(Spacer(1, 0.3 * inch))

    # Bill To Section
    bill_to_heading = Paragraph("Bill To:", heading_style)
    story.append(bill_to_heading)

    if invoice.user:
        customer_info = [
            [f"{invoice.user.first_name} {invoice.user.last_name}"],
            [f"Email: {invoice.user.email}"],
            [f"Phone: {invoice.user.phone}"],
        ]

        if invoice.user.address:
            customer_info.append([f"Address: {invoice.user.address}"])
        if invoice.user.city and invoice.user.state:
            customer_info.append([f"{invoice.user.city}, {invoice.user.state} {invoice.user.pincode or ''}"])

        customer_table = Table(customer_info, colWidths=[6 * inch])
        customer_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(customer_table)

    story.append(Spacer(1, 0.3 * inch))

    # Items Section
    items_heading = Paragraph("Invoice Details:", heading_style)
    story.append(items_heading)

    # Invoice items table
    items_data = [['Description', 'Amount']]

    # Add membership if available
    if invoice.membership and invoice.membership.plan:
        plan = invoice.membership.plan
        description = f"Membership: {plan.name}"
        if plan.duration_months:
            description += f" ({plan.duration_months} months)"
        items_data.append([description, f"${float(invoice.subtotal):,.2f}"])
    else:
        items_data.append(['Payment', f"${float(invoice.subtotal):,.2f}"])

    # Subtotal
    items_data.append(['', ''])
    items_data.append(['Subtotal:', f"${float(invoice.subtotal):,.2f}"])

    # Tax
    if invoice.tax_amount and invoice.tax_amount > 0:
        items_data.append(['Tax:', f"${float(invoice.tax_amount):,.2f}"])

    # Discount
    if invoice.discount_amount and invoice.discount_amount > 0:
        items_data.append(['Discount:', f"-${float(invoice.discount_amount):,.2f}"])

    # Total
    items_data.append(['Total Amount:', f"${float(invoice.total_amount):,.2f}"])

    items_table = Table(items_data, colWidths=[4.5 * inch, 1.5 * inch])
    items_table.setStyle(TableStyle([
        # Header row
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a73e8')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),

        # Body
        ('FONT', (0, 1), (-1, -4), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -4), 10),
        ('BOTTOMPADDING', (0, 1), (-1, -4), 8),

        # Subtotal, Tax, Discount
        ('FONT', (0, -3), (-1, -2), 'Helvetica'),
        ('FONTSIZE', (0, -3), (-1, -2), 10),
        ('BOTTOMPADDING', (0, -3), (-1, -2), 6),

        # Total row
        ('FONT', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, -1), (-1, -1), 12),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.HexColor('#1a73e8')),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#1a73e8')),
        ('BOTTOMPADDING', (0, -1), (-1, -1), 12),

        # Grid
        ('GRID', (0, 0), (-1, -4), 1, colors.grey),
        ('BOX', (0, 0), (-1, -1), 2, colors.black),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 0.3 * inch))

    # Payment Information
    if invoice.payment:
        payment_heading = Paragraph("Payment Information:", heading_style)
        story.append(payment_heading)

        payment_info = [
            ['Payment Method:', invoice.payment.payment_method.value.replace('_', ' ').title()],
            ['Payment Status:', invoice.payment.payment_status.value.title()],
            ['Payment Date:', invoice.payment.payment_date.strftime('%Y-%m-%d %H:%M')],
        ]

        if invoice.payment.transaction_id:
            payment_info.append(['Transaction ID:', invoice.payment.transaction_id])

        payment_table = Table(payment_info, colWidths=[2 * inch, 3 * inch])
        payment_table.setStyle(TableStyle([
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONT', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(payment_table)
        story.append(Spacer(1, 0.3 * inch))

    # Notes
    if invoice.notes:
        notes_heading = Paragraph("Notes:", heading_style)
        story.append(notes_heading)
        notes_text = Paragraph(invoice.notes, styles['Normal'])
        story.append(notes_text)
        story.append(Spacer(1, 0.2 * inch))

    # Footer
    story.append(Spacer(1, 0.5 * inch))
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.grey,
        alignment=1  # Center
    )
    footer_text = Paragraph(
        f"Generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}<br/>Thank you for your business!",
        footer_style
    )
    story.append(footer_text)

    # Build PDF
    try:
        doc.build(story)
        return filepath
    except Exception as e:
        print(f"Error generating PDF: {e}")
        return None


def get_invoice_pdf_path(invoice_number: str, output_dir: str = "invoices") -> str:
    """
    Get the expected path for an invoice PDF

    Args:
        invoice_number: Invoice number
        output_dir: Directory where PDFs are saved

    Returns:
        Expected file path
    """
    filename = f"invoice_{invoice_number.replace('/', '_')}.pdf"
    return os.path.join(output_dir, filename)
