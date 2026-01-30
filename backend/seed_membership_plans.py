"""
Seed database with default membership plans
"""
from app.core.database import SessionLocal
from app.models.membership_plan import MembershipPlan, PlanDuration, PlanCategory
from decimal import Decimal

def seed_membership_plans():
    """Create default membership plans if they don't exist"""
    db = SessionLocal()

    try:
        # Check if plans already exist
        existing_plans = db.query(MembershipPlan).count()
        if existing_plans > 0:
            print(f"[OK] Membership plans already exist ({existing_plans} plans found)")
            return

        # Create default membership plans
        plans = [
            MembershipPlan(
                id=1,
                name="Basic Monthly",
                description="Basic gym access with standard equipment",
                duration=PlanDuration.MONTHLY,
                duration_days=30,
                category=PlanCategory.BASIC,
                price=Decimal("999.00"),
                features="Access to gym equipment, Locker facility, 12 hours access (6 AM - 6 PM)",
                is_active=True
            ),
            MembershipPlan(
                id=2,
                name="Premium Monthly",
                description="Premium gym access with all facilities",
                duration=PlanDuration.MONTHLY,
                duration_days=30,
                category=PlanCategory.PREMIUM,
                price=Decimal("1499.00"),
                features="24/7 gym access, Personal trainer consultation, Group classes, Locker facility, Steam & Sauna",
                is_active=True
            ),
            MembershipPlan(
                id=3,
                name="VIP Monthly",
                description="VIP membership with exclusive benefits",
                duration=PlanDuration.MONTHLY,
                duration_days=30,
                category=PlanCategory.VIP,
                price=Decimal("2499.00"),
                features="24/7 access, Personal trainer sessions (4/month), All group classes, Spa access, Guest passes (2/month), Nutritionist consultation",
                is_active=True
            ),
            MembershipPlan(
                id=4,
                name="Basic Quarterly",
                description="3-month basic gym membership",
                duration=PlanDuration.QUARTERLY,
                duration_days=90,
                category=PlanCategory.BASIC,
                price=Decimal("2699.00"),
                features="Access to gym equipment, Locker facility, 12 hours access (6 AM - 6 PM), Save 10% vs monthly",
                is_active=True
            ),
            MembershipPlan(
                id=5,
                name="Premium Quarterly",
                description="3-month premium membership",
                duration=PlanDuration.QUARTERLY,
                duration_days=90,
                category=PlanCategory.PREMIUM,
                price=Decimal("3999.00"),
                features="24/7 gym access, Personal trainer consultation, Group classes, Locker facility, Steam & Sauna, Save 11% vs monthly",
                is_active=True
            ),
            MembershipPlan(
                id=6,
                name="Basic Yearly",
                description="Annual basic gym membership - Best value!",
                duration=PlanDuration.YEARLY,
                duration_days=365,
                category=PlanCategory.BASIC,
                price=Decimal("9999.00"),
                features="Access to gym equipment, Locker facility, 12 hours access (6 AM - 6 PM), Save 17% vs monthly",
                is_active=True
            ),
            MembershipPlan(
                id=7,
                name="Premium Yearly",
                description="Annual premium membership - Ultimate value!",
                duration=PlanDuration.YEARLY,
                duration_days=365,
                category=PlanCategory.PREMIUM,
                price=Decimal("14999.00"),
                features="24/7 gym access, Personal trainer consultation, Group classes, Locker facility, Steam & Sauna, Save 17% vs monthly",
                is_active=True
            ),
            MembershipPlan(
                id=8,
                name="VIP Yearly",
                description="Annual VIP membership - Premium experience!",
                duration=PlanDuration.YEARLY,
                duration_days=365,
                category=PlanCategory.VIP,
                price=Decimal("24999.00"),
                features="24/7 access, Personal trainer (48 sessions/year), All classes, Spa access, Guest passes (24/year), Nutritionist, Priority booking, Save 17% vs monthly",
                is_active=True
            ),
        ]

        db.add_all(plans)
        db.commit()

        print("[OK] Successfully created 8 default membership plans:")
        print("  Monthly Plans:")
        print("    1. Basic Monthly - Rs. 999")
        print("    2. Premium Monthly - Rs. 1,499")
        print("    3. VIP Monthly - Rs. 2,499")
        print("  Quarterly Plans:")
        print("    4. Basic Quarterly - Rs. 2,699 (10% off)")
        print("    5. Premium Quarterly - Rs. 3,999 (11% off)")
        print("  Yearly Plans:")
        print("    6. Basic Yearly - Rs. 9,999 (17% off)")
        print("    7. Premium Yearly - Rs. 14,999 (17% off)")
        print("    8. VIP Yearly - Rs. 24,999 (17% off)")

    except Exception as e:
        print(f"[ERROR] Error seeding membership plans: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding database with default membership plans...")
    seed_membership_plans()
    print("\nDone!")
