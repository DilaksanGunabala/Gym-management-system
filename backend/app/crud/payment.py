"""
Payment CRUD Operations
"""
from typing import Optional, List
from datetime import datetime
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, and_, extract
from app.models.payment import Payment, PaymentStatus, PaymentMethod
from app.models.user import User
from app.models.membership import Membership
from app.models.membership_plan import MembershipPlan
from app.schemas.payment import PaymentCreate, PaymentUpdate
from decimal import Decimal


def get_payment_by_id(db: Session, payment_id: int) -> Optional[Payment]:
    """Get payment by ID with related data"""
    return db.query(Payment).options(
        joinedload(Payment.user),
        joinedload(Payment.membership).joinedload(Membership.plan),
        joinedload(Payment.invoice)
    ).filter(Payment.id == payment_id).first()


def get_payment_by_transaction_id(db: Session, transaction_id: str) -> Optional[Payment]:
    """Get payment by transaction ID"""
    return db.query(Payment).filter(Payment.transaction_id == transaction_id).first()


def create_payment(db: Session, payment: PaymentCreate) -> Payment:
    """Create new payment"""
    db_payment = Payment(
        user_id=payment.user_id,
        membership_id=payment.membership_id,
        amount=payment.amount,
        payment_method=payment.payment_method,
        payment_status=payment.payment_status,
        transaction_id=payment.transaction_id,
        payment_date=payment.payment_date,
        notes=payment.notes,
        received_by=payment.received_by,
    )

    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    return db_payment


def get_payments(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    user_id: Optional[int] = None,
    membership_id: Optional[int] = None,
    payment_status: Optional[PaymentStatus] = None,
    payment_method: Optional[PaymentMethod] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
) -> List[Payment]:
    """Get all payments with optional filters"""
    query = db.query(Payment).options(
        joinedload(Payment.user),
        joinedload(Payment.membership).joinedload(Membership.plan)
    )

    if user_id is not None:
        query = query.filter(Payment.user_id == user_id)

    if membership_id is not None:
        query = query.filter(Payment.membership_id == membership_id)

    if payment_status is not None:
        query = query.filter(Payment.payment_status == payment_status)

    if payment_method is not None:
        query = query.filter(Payment.payment_method == payment_method)

    if start_date is not None:
        query = query.filter(Payment.payment_date >= start_date)

    if end_date is not None:
        query = query.filter(Payment.payment_date <= end_date)

    return query.order_by(Payment.payment_date.desc()).offset(skip).limit(limit).all()


def update_payment(db: Session, payment_id: int, payment_update: PaymentUpdate) -> Optional[Payment]:
    """Update payment"""
    db_payment = get_payment_by_id(db, payment_id)
    if not db_payment:
        return None

    update_data = payment_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_payment, field, value)

    db.commit()
    db.refresh(db_payment)
    return db_payment


def update_payment_status(db: Session, payment_id: int, status: PaymentStatus) -> Optional[Payment]:
    """Update payment status"""
    db_payment = get_payment_by_id(db, payment_id)
    if not db_payment:
        return None

    db_payment.payment_status = status
    db.commit()
    db.refresh(db_payment)
    return db_payment


def get_user_payment_history(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Payment]:
    """Get payment history for a user"""
    return db.query(Payment).options(
        joinedload(Payment.membership).joinedload(Membership.plan),
        joinedload(Payment.invoice)
    ).filter(
        Payment.user_id == user_id
    ).order_by(Payment.payment_date.desc()).offset(skip).limit(limit).all()


def get_revenue_summary(
    db: Session,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    branch_id: Optional[int] = None
) -> dict:
    """Get revenue summary with optional date range and branch filter"""
    query = db.query(
        func.sum(Payment.amount).label('total_revenue'),
        func.count(Payment.id).label('total_payments'),
        func.avg(Payment.amount).label('average_payment')
    ).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    # Apply date filters
    if start_date is not None:
        query = query.filter(Payment.payment_date >= start_date)

    if end_date is not None:
        query = query.filter(Payment.payment_date <= end_date)

    # Apply branch filter by joining with users
    if branch_id is not None:
        query = query.join(User).filter(User.branch_id == branch_id)

    result = query.first()

    # Get revenue by payment method
    payment_method_query = db.query(
        Payment.payment_method,
        func.sum(Payment.amount).label('method_revenue'),
        func.count(Payment.id).label('method_count')
    ).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    if start_date is not None:
        payment_method_query = payment_method_query.filter(Payment.payment_date >= start_date)

    if end_date is not None:
        payment_method_query = payment_method_query.filter(Payment.payment_date <= end_date)

    if branch_id is not None:
        payment_method_query = payment_method_query.join(User).filter(User.branch_id == branch_id)

    payment_methods = payment_method_query.group_by(Payment.payment_method).all()

    return {
        'total_revenue': float(result.total_revenue) if result.total_revenue else 0.0,
        'total_payments': result.total_payments or 0,
        'average_payment': float(result.average_payment) if result.average_payment else 0.0,
        'by_payment_method': [
            {
                'method': method.payment_method.value,
                'revenue': float(method.method_revenue),
                'count': method.method_count
            }
            for method in payment_methods
        ]
    }


def get_monthly_revenue(db: Session, year: int, branch_id: Optional[int] = None) -> List[dict]:
    """Get monthly revenue breakdown for a year"""
    query = db.query(
        extract('month', Payment.payment_date).label('month'),
        func.sum(Payment.amount).label('revenue'),
        func.count(Payment.id).label('count')
    ).filter(
        and_(
            Payment.payment_status == PaymentStatus.COMPLETED,
            extract('year', Payment.payment_date) == year
        )
    )

    if branch_id is not None:
        query = query.join(User).filter(User.branch_id == branch_id)

    results = query.group_by(extract('month', Payment.payment_date)).order_by('month').all()

    return [
        {
            'month': int(result.month),
            'revenue': float(result.revenue),
            'count': result.count
        }
        for result in results
    ]


def delete_payment(db: Session, payment_id: int) -> bool:
    """Delete payment (soft delete by marking as failed)"""
    db_payment = get_payment_by_id(db, payment_id)
    if not db_payment:
        return False

    # Soft delete by marking as failed
    db_payment.payment_status = PaymentStatus.FAILED
    db.commit()
    return True
