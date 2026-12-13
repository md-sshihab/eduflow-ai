import asyncio
import os

from sqlalchemy import select

from app.database.connection import AsyncSessionLocal, engine
from app.core.security import hash_password

from app.modules.auth.models.user import User
from app.modules.centers.models.center import Center


async def seed_data():
    # Get demo admin credentials
    admin_email = os.getenv("SEED_ADMIN_EMAIL")
    admin_password = os.getenv("SEED_ADMIN_PASSWORD")

    # Validate credentials before database operations
    if not admin_email or not admin_password:
        raise ValueError(
            "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD "
            "must be configured."
        )

    async with AsyncSessionLocal() as db:
        try:
            print("Starting database seeding...")

            # Check existing demo center
            center_result = await db.execute(
                select(Center).where(
                    Center.email == "demo@eduflow.com"
                )
            )

            center = center_result.scalar_one_or_none()

            # Create demo center if it does not exist
            if not center:
                center = Center(
                    name="EduFlow Demo Center",
                    email="demo@eduflow.com",
                    phone="01700000000",
                    address="Dhaka, Bangladesh",
                )

                db.add(center)
                await db.flush()

                print("Demo center created.")
            else:
                print("Demo center already exists.")

            # Check existing admin
            user_result = await db.execute(
                select(User).where(User.email == admin_email)
            )

            admin = user_result.scalar_one_or_none()

            # Create demo admin if it does not exist
            if not admin:
                admin = User(
                    center_id=center.id,
                    full_name="Demo Admin",
                    email=admin_email,
                    hashed_password=hash_password(admin_password),
                    role="center_admin",
                    is_active=True,
                )

                db.add(admin)
                print("Demo admin created.")

            else:
                if admin.center_id != center.id:
                    raise ValueError(
                        "Admin email already belongs to another center."
                    )

                print("Demo admin already exists.")

            # Save changes
            await db.commit()

            print("Database seeding completed successfully.")

        except Exception as error:
            await db.rollback()
            print(f"Seeding failed: {error}")
            raise


async def main():
    try:
        await seed_data()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())