"""
Payment Management Endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.payment import Payment
from app.models.payment import Payment as PaymentModel, PaymentStatus

router = APIRouter()


@router.get("", response_model=List[Payment])
async def get_payments(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    membership_id: Optional[int] = Query(None, description="Filter by membership ID"),
    payment_status: Optional[PaymentStatus] = Query(None, description="Filter by payment status"),
    db: Session = Depends(get_db)
):
    """
    Get all payments with pagination and optional filtering
    """
    query = db.query(PaymentModel)

    if user_id is not None:
        query = query.filter(PaymentModel.user_id == user_id)
    if membership_id is not None:
        query = query.filter(PaymentModel.membership_id == membership_id)
    if payment_status is not None:
        query = query.filter(PaymentModel.payment_status == payment_status)

    payments = query.order_by(PaymentModel.payment_date.desc()).offset(skip).limit(limit).all()
    return payments


@router.post("")
async def create_payment():
    """Record payment"""
    return {"message": "Create payment endpoint"}

@router.get("/invoices/user/{user_id}/history", response_model=List[Invoice])
def get_user_invoices(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    """Get all invoices for a specific user"""
    # Verify user exists
    user = crud_user.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found"
        )

    return crud_invoice.get_user_invoices(db, user_id, skip, limit)


@router.get("/invoices/{invoice_id}/download")
def download_invoice_pdf(
    invoice_id: int,
    db: Session = Depends(get_db)
):
    """
    Download invoice as PDF

    Generates and downloads the invoice PDF file
    """
    # Get invoice
    invoice = crud_invoice.get_invoice_by_id(db, invoice_id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Invoice with ID {invoice_id} not found"
        )

    # Check if PDF already exists
    if invoice.pdf_path and os.path.exists(invoice.pdf_path):
        pdf_path = invoice.pdf_path
    else:
        # Generate PDF
        pdf_path = generate_invoice_pdf(db, invoice_id)
        if not pdf_path:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate invoice PDF"
            )

        # Update invoice with PDF path
        crud_invoice.update_invoice_pdf_path(db, invoice_id, pdf_path)

    # Return file
    return FileResponse(
        path=pdf_path,
        filename=f"invoice_{invoice.invoice_number}.pdf",
        media_type="application/pdf"
    )
