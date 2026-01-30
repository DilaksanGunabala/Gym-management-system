"""
Reports and Analytics CRUD Operations
"""
from typing import Optional, List
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, and_, or_, case
from app.models.attendance import Attendance
from app.models.payment import Payment, PaymentStatus, PaymentMethod
from app.models.membership import Membership, MembershipStatus
from app.models.user import User, UserStatus
from app.models.branch import Branch
from app.models.membership_plan import MembershipPlan
from app.models.role import Role


def get_attendance_summary(
    db: Session,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    branch_id: Optional[int] = None
) -> dict:
    """
    Get attendance summary statistics

    Returns:
    - Total check-ins
    - Total unique members
    - Average attendance per day
    - Peak attendance day
    - Breakdown by branch
    """
    query = db.query(Attendance)

    if start_date:
        query = query.filter(Attendance.check_in_time >= start_date)
    if end_date:
        query = query.filter(Attendance.check_in_time <= end_date)
    if branch_id:
        query = query.filter(Attendance.branch_id == branch_id)

    # Total check-ins
    total_checkins = query.count()

    # Unique members
    unique_members = db.query(func.count(func.distinct(Attendance.user_id))).filter(
        and_(
            Attendance.check_in_time >= start_date if start_date else True,
            Attendance.check_in_time <= end_date if end_date else True,
            Attendance.branch_id == branch_id if branch_id else True
        )
    ).scalar() or 0

    # Daily breakdown
    daily_stats = db.query(
        func.date(Attendance.check_in_time).label('date'),
        func.count(Attendance.id).label('count')
    ).filter(
        and_(
            Attendance.check_in_time >= start_date if start_date else True,
            Attendance.check_in_time <= end_date if end_date else True,
            Attendance.branch_id == branch_id if branch_id else True
        )
    ).group_by(func.date(Attendance.check_in_time)).all()

    # Calculate average
    avg_per_day = total_checkins / len(daily_stats) if daily_stats else 0

    # Find peak day
    peak_day = max(daily_stats, key=lambda x: x.count) if daily_stats else None

    # Branch breakdown (if not filtered by branch)
    branch_breakdown = []
    if not branch_id:
        branch_stats = db.query(
            Branch.id,
            Branch.name,
            func.count(Attendance.id).label('count')
        ).join(Attendance).filter(
            and_(
                Attendance.check_in_time >= start_date if start_date else True,
                Attendance.check_in_time <= end_date if end_date else True
            )
        ).group_by(Branch.id, Branch.name).all()

        branch_breakdown = [
            {'branch_id': b.id, 'branch_name': b.name, 'count': b.count}
            for b in branch_stats
        ]

    return {
        'total_checkins': total_checkins,
        'unique_members': unique_members,
        'average_per_day': round(avg_per_day, 2),
        'peak_day': {
            'date': str(peak_day.date),
            'count': peak_day.count
        } if peak_day else None,
        'by_branch': branch_breakdown,
        'daily_stats': [
            {'date': str(d.date), 'count': d.count}
            for d in daily_stats
        ]
    }


def get_revenue_report(
    db: Session,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    branch_id: Optional[int] = None
) -> dict:
    """
    Get comprehensive revenue report

    Returns:
    - Total revenue
    - Revenue by payment method
    - Revenue by membership plan
    - Daily/Monthly breakdown
    - Average transaction value
    """
    query = db.query(Payment).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    if start_date:
        query = query.filter(Payment.payment_date >= start_date)
    if end_date:
        query = query.filter(Payment.payment_date <= end_date)
    if branch_id:
        query = query.join(User).filter(User.branch_id == branch_id)

    # Total revenue
    total_revenue = db.query(func.sum(Payment.amount)).filter(
        and_(
            Payment.payment_status == PaymentStatus.COMPLETED,
            Payment.payment_date >= start_date if start_date else True,
            Payment.payment_date <= end_date if end_date else True
        )
    )

    if branch_id:
        total_revenue = total_revenue.join(User).filter(User.branch_id == branch_id)

    total_revenue = total_revenue.scalar() or 0

    # Count transactions
    total_transactions = query.count()

    # Average transaction value
    avg_transaction = float(total_revenue) / total_transactions if total_transactions > 0 else 0

    # By payment method
    method_query = db.query(
        Payment.payment_method,
        func.sum(Payment.amount).label('revenue'),
        func.count(Payment.id).label('count')
    ).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    if start_date:
        method_query = method_query.filter(Payment.payment_date >= start_date)
    if end_date:
        method_query = method_query.filter(Payment.payment_date <= end_date)
    if branch_id:
        method_query = method_query.join(User).filter(User.branch_id == branch_id)

    by_method = method_query.group_by(Payment.payment_method).all()

    # By membership plan
    plan_query = db.query(
        MembershipPlan.name,
        func.sum(Payment.amount).label('revenue'),
        func.count(Payment.id).label('count')
    ).join(Membership, Payment.membership_id == Membership.id).join(
        MembershipPlan, Membership.plan_id == MembershipPlan.id
    ).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    if start_date:
        plan_query = plan_query.filter(Payment.payment_date >= start_date)
    if end_date:
        plan_query = plan_query.filter(Payment.payment_date <= end_date)
    if branch_id:
        plan_query = plan_query.join(User).filter(User.branch_id == branch_id)

    by_plan = plan_query.group_by(MembershipPlan.name).all()

    # Daily breakdown
    daily_query = db.query(
        func.date(Payment.payment_date).label('date'),
        func.sum(Payment.amount).label('revenue'),
        func.count(Payment.id).label('count')
    ).filter(Payment.payment_status == PaymentStatus.COMPLETED)

    if start_date:
        daily_query = daily_query.filter(Payment.payment_date >= start_date)
    if end_date:
        daily_query = daily_query.filter(Payment.payment_date <= end_date)
    if branch_id:
        daily_query = daily_query.join(User).filter(User.branch_id == branch_id)

    daily_stats = daily_query.group_by(func.date(Payment.payment_date)).order_by(func.date(Payment.payment_date)).all()

    return {
        'total_revenue': float(total_revenue),
        'total_transactions': total_transactions,
        'average_transaction': round(avg_transaction, 2),
        'by_payment_method': [
            {
                'method': m.payment_method.value,
                'revenue': float(m.revenue),
                'count': m.count
            }
            for m in by_method
        ],
        'by_membership_plan': [
            {
                'plan': p.name,
                'revenue': float(p.revenue),
                'count': p.count
            }
            for p in by_plan
        ],
        'daily_breakdown': [
            {
                'date': str(d.date),
                'revenue': float(d.revenue),
                'count': d.count
            }
            for d in daily_stats
        ]
    }


def get_expiring_memberships(
    db: Session,
    days_ahead: int = 30,
    branch_id: Optional[int] = None
) -> List[dict]:
    """
    Get memberships expiring in the next X days

    Returns list of memberships with user and plan details
    """
    today = date.today()
    expiry_date = today + timedelta(days=days_ahead)

    query = db.query(Membership).options(
        joinedload(Membership.user),
        joinedload(Membership.plan),
        joinedload(Membership.branch)
    ).filter(
        and_(
            Membership.end_date >= today,
            Membership.end_date <= expiry_date,
            Membership.status == MembershipStatus.ACTIVE
        )
    )

    if branch_id:
        query = query.filter(Membership.branch_id == branch_id)

    memberships = query.order_by(Membership.end_date).all()

    return [
        {
            'membership_id': m.id,
            'user_id': m.user_id,
            'user_name': f"{m.user.first_name} {m.user.last_name}",
            'user_email': m.user.email,
            'user_phone': m.user.phone,
            'plan_name': m.plan.name if m.plan else None,
            'plan_price': float(m.plan.price) if m.plan else 0,
            'start_date': str(m.start_date),
            'end_date': str(m.end_date),
            'days_until_expiry': (m.end_date - today).days,
            'branch_name': m.branch.name if m.branch else None,
            'status': m.status.value
        }
        for m in memberships
    ]


def get_dashboard_stats(
    db: Session,
    role_id: int,
    user_id: Optional[int] = None,
    branch_id: Optional[int] = None
) -> dict:
    """
    Get dashboard statistics based on user role

    Roles:
    - 1: Admin (Super Admin) - All stats
    - 2: Trainer - Assigned member stats
    - 3: Member - Personal stats
    - 4: Staff - Branch stats
    """
    stats = {}

    # Super Admin / Staff stats
    if role_id in [1, 4]:
        # Total members
        member_query = db.query(User).filter(User.role_id == 3)
        if branch_id and role_id == 4:
            member_query = member_query.filter(User.branch_id == branch_id)
        stats['total_members'] = member_query.count()

        # Active members
        stats['active_members'] = member_query.filter(User.status == UserStatus.ACTIVE).count()

        # Total branches (admin only)
        if role_id == 1:
            stats['total_branches'] = db.query(Branch).count()

        # Active memberships
        membership_query = db.query(Membership).filter(Membership.status == MembershipStatus.ACTIVE)
        if branch_id and role_id == 4:
            membership_query = membership_query.filter(Membership.branch_id == branch_id)
        stats['active_memberships'] = membership_query.count()

        # Expiring soon (next 30 days)
        today = date.today()
        expiry_date = today + timedelta(days=30)
        expiring_query = db.query(Membership).filter(
            and_(
                Membership.end_date >= today,
                Membership.end_date <= expiry_date,
                Membership.status == MembershipStatus.ACTIVE
            )
        )
        if branch_id and role_id == 4:
            expiring_query = expiring_query.filter(Membership.branch_id == branch_id)
        stats['expiring_soon'] = expiring_query.count()

        # Revenue (this month)
        month_start = date.today().replace(day=1)
        revenue_query = db.query(func.sum(Payment.amount)).filter(
            and_(
                Payment.payment_status == PaymentStatus.COMPLETED,
                Payment.payment_date >= month_start
            )
        )
        if branch_id and role_id == 4:
            revenue_query = revenue_query.join(User).filter(User.branch_id == branch_id)
        stats['revenue_this_month'] = float(revenue_query.scalar() or 0)

        # Attendance today
        today_start = datetime.combine(today, datetime.min.time())
        today_end = datetime.combine(today, datetime.max.time())
        attendance_query = db.query(Attendance).filter(
            and_(
                Attendance.check_in_time >= today_start,
                Attendance.check_in_time <= today_end
            )
        )
        if branch_id and role_id == 4:
            attendance_query = attendance_query.filter(Attendance.branch_id == branch_id)
        stats['attendance_today'] = attendance_query.count()

    # Trainer stats
    elif role_id == 2:
        # For trainers, we could show members they're training (if that relationship exists)
        # For now, show general stats
        stats['total_members'] = db.query(User).filter(User.role_id == 3).count()
        stats['attendance_today'] = db.query(Attendance).filter(
            Attendance.check_in_time >= datetime.combine(date.today(), datetime.min.time())
        ).count()

    # Member stats
    elif role_id == 3 and user_id:
        # Personal membership status
        active_membership = db.query(Membership).filter(
            and_(
                Membership.user_id == user_id,
                Membership.status == MembershipStatus.ACTIVE
            )
        ).options(joinedload(Membership.plan)).first()

        if active_membership:
            stats['membership'] = {
                'plan_name': active_membership.plan.name if active_membership.plan else None,
                'start_date': str(active_membership.start_date),
                'end_date': str(active_membership.end_date),
                'days_remaining': (active_membership.end_date - date.today()).days,
                'status': active_membership.status.value
            }
        else:
            stats['membership'] = None

        # Total attendance (all time)
        stats['total_visits'] = db.query(Attendance).filter(Attendance.user_id == user_id).count()

        # Attendance this month
        month_start = date.today().replace(day=1)
        stats['visits_this_month'] = db.query(Attendance).filter(
            and_(
                Attendance.user_id == user_id,
                Attendance.check_in_time >= month_start
            )
        ).count()

        # Last payment
        last_payment = db.query(Payment).filter(
            and_(
                Payment.user_id == user_id,
                Payment.payment_status == PaymentStatus.COMPLETED
            )
        ).order_by(Payment.payment_date.desc()).first()

        if last_payment:
            stats['last_payment'] = {
                'amount': float(last_payment.amount),
                'date': str(last_payment.payment_date),
                'method': last_payment.payment_method.value
            }
        else:
            stats['last_payment'] = None

    return stats


def get_member_attendance_report(
    db: Session,
    user_id: int,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
) -> dict:
    """
    Get detailed attendance report for a specific member
    """
    query = db.query(Attendance).filter(Attendance.user_id == user_id)

    if start_date:
        query = query.filter(Attendance.check_in_time >= start_date)
    if end_date:
        query = query.filter(Attendance.check_in_time <= end_date)

    attendances = query.order_by(Attendance.check_in_time.desc()).all()

    # Calculate statistics
    total_visits = len(attendances)

    # Calculate average duration
    durations = []
    for a in attendances:
        if a.check_out_time:
            duration = (a.check_out_time - a.check_in_time).total_seconds() / 3600
            durations.append(duration)

    avg_duration = sum(durations) / len(durations) if durations else 0

    # Count by method
    by_method = {}
    for a in attendances:
        method = a.check_in_method or 'manual'
        by_method[method] = by_method.get(method, 0) + 1

    return {
        'user_id': user_id,
        'total_visits': total_visits,
        'average_duration_hours': round(avg_duration, 2),
        'by_check_in_method': by_method,
        'visits': [
            {
                'id': a.id,
                'check_in_time': str(a.check_in_time),
                'check_out_time': str(a.check_out_time) if a.check_out_time else None,
                'duration_hours': round((a.check_out_time - a.check_in_time).total_seconds() / 3600, 2) if a.check_out_time else None,
                'method': a.check_in_method,
                'branch_id': a.branch_id
            }
            for a in attendances
        ]
    }
