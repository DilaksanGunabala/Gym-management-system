"""
Invoice CRUD Operations
"""
from typing import Optional, List
from datetime import datetime
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.membership import Membership
from app.models.membership_plan import MembershipPlan
from app.models.user import User
from app.schemas.invoice import InvoiceCreate, InvoiceUpdate


def generate_invoice_number(db: Session) -> str:
    """Generate unique invoice number"""
    # Get the last invoice number
    last_invoice = db.query(Invoice).order_by(Invoice.id.desc()).first()

    if last_invoice and last_invoice.invoice_number:
        # Extract number from last invoice (format: INV-YYYYMM-XXXX)
        try:
            last_num = int(last_invoice.invoice_number.split('-')[-1])
            next_num = last_num + 1
        except (ValueError, IndexError):
            next_num = 1
    else:
        next_num = 1

    # Format: INV-YYYYMM-XXXX
    current_date = datetime.now()
    invoice_number = f"INV-{current_date.strftime('%Y%m')}-{next_num:04d}"

    return invoice_number


def get_invoice_by_id(db: Session, invoice_id: int) -> Optional[Invoice]:
    """Get invoice by ID with related data"""
    return db.query(Invoice).options(
        joinedload(Invoice.user),
        joinedload(Invoice.membership).joinedload(Membership.plan),
        joinedload(Invoice.payment)
    ).filter(Invoice.id == invoice_id).first()


def get_invoice_by_number(db: Session, invoice_number: str) -> Optional[Invoice]:
    """Get invoice by invoice number"""
    return db.query(Invoice).options(
        joinedload(Invoice.user),
        joinedload(Invoice.membership),
        joinedload(Invoice.payment)
    ).filter(Invoice.invoice_number == invoice_number).first()


def get_invoice_by_payment_id(db: Session, payment_id: int) -> Optional[Invoice]:
    """Get invoice by payment ID"""
    return db.query(Invoice).options(
        joinedload(Invoice.user),
        joinedload(Invoice.membership),
        joinedload(Invoice.payment)
    ).filter(Invoice.payment_id == payment_id).first()


def create_invoice(db: Session, invoice: InvoiceCreate) -> Invoice:
    """Create new invoice"""
    # Generate invoice number
    invoice_number = generate_invoice_number(db)

    # Calculate total amount
    total_amount = invoice.subtotal + invoice.tax_amount - invoice.discount_amount

    db_invoice = Invoice(
        invoice_number=invoice_number,
        user_id=invoice.user_id,
        membership_id=invoice.membership_id,
        payment_id=invoice.payment_id,
        subtotal=invoice.subtotal,
        tax_amount=invoice.tax_amount,
        discount_amount=invoice.discount_amount,
        total_amount=total_amount,
        invoice_date=invoice.invoice_date,
        due_date=invoice.due_date,
        notes=invoice.notes,
    )

    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    return db_invoice


def create_invoice_from_payment(db: Session, payment_id: int) -> Optional[Invoice]:
    """Create invoice automatically from payment"""
    # Get payment with related data
    payment = db.query(Payment).options(
        joinedload(Payment.user),
        joinedload(Payment.membership)
    ).filter(Payment.id == payment_id).first()

    if not payment:
        return None

    # Check if invoice already exists for this payment
    existing_invoice = get_invoice_by_payment_id(db, payment_id)
    if existing_invoice:
        return existing_invoice

    # Generate invoice number
    invoice_number = generate_invoice_number(db)

    # Create invoice from payment
    db_invoice = Invoice(
        invoice_number=invoice_number,
        user_id=payment.user_id,
        membership_id=payment.membership_id,
        payment_id=payment.id,
        subtotal=payment.amount,
        tax_amount=0,
        discount_amount=0,
        total_amount=payment.amount,
        invoice_date=payment.payment_date,
        due_date=payment.payment_date,
        notes=payment.notes,
    )

    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    return db_invoice


def get_invoices(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    user_id: Optional[int] = None,
    membership_id: Optional[int] = None,
    payment_id: Optional[int] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
) -> List[Invoice]:
    """Get all invoices with optional filters"""
    query = db.query(Invoice).options(
        joinedload(Invoice.user),
        joinedload(Invoice.membership).joinedload(Membership.plan),
        joinedload(Invoice.payment)
    )

    if user_id is not None:
        query = query.filter(Invoice.user_id == user_id)

    if membership_id is not None:
        query = query.filter(Invoice.membership_id == membership_id)

    if payment_id is not None:
        query = query.filter(Invoice.payment_id == payment_id)

    if start_date is not None:
        query = query.filter(Invoice.invoice_date >= start_date)

    if end_date is not None:
        query = query.filter(Invoice.invoice_date <= end_date)

    return query.order_by(Invoice.invoice_date.desc()).offset(skip).limit(limit).all()


def update_invoice(db: Session, invoice_id: int, invoice_update: InvoiceUpdate) -> Optional[Invoice]:
    """Update invoice"""
    db_invoice = get_invoice_by_id(db, invoice_id)
    if not db_invoice:
        return None

    update_data = invoice_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_invoice, field, value)

    db.commit()
    db.refresh(db_invoice)
    return db_invoice


def update_invoice_pdf_path(db: Session, invoice_id: int, pdf_path: str) -> Optional[Invoice]:
    """Update invoice PDF path"""
    db_invoice = get_invoice_by_id(db, invoice_id)
    if not db_invoice:
        return None

    db_invoice.pdf_path = pdf_path
    db.commit()
    db.refresh(db_invoice)
    return db_invoice


def get_user_invoices(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Invoice]:
    """Get all invoices for a user"""
    return db.query(Invoice).options(
        joinedload(Invoice.membership).joinedload(Membership.plan),
        joinedload(Invoice.payment)
    ).filter(
        Invoice.user_id == user_id
    ).order_by(Invoice.invoice_date.desc()).offset(skip).limit(limit).all()


def delete_invoice(db: Session, invoice_id: int) -> bool:
    """Delete invoice (hard delete)"""
    db_invoice = get_invoice_by_id(db, invoice_id)
    if not db_invoice:
        return False

    db.delete(db_invoice)
    db.commit()
    return True
