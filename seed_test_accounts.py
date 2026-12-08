"""Create (or refresh) the local test accounts in demo_accounts.DEMO_ACCOUNTS.

    python seed_test_accounts.py

Idempotent: existing test users get their role, tier and password reset.
For local development only - refuses to run unless FLASK_DEBUG or
SHOW_DEMO_LOGINS is set, so it is not run against production by accident.
"""
import os
import sys

from werkzeug.security import generate_password_hash


def main():
    if not (os.getenv("FLASK_DEBUG", "").lower() in ("1", "true", "yes")
            or os.getenv("SHOW_DEMO_LOGINS") == "1"):
        sys.exit("Refusing to seed test accounts: set FLASK_DEBUG=1 or SHOW_DEMO_LOGINS=1 (dev only).")

    from app import create_app
    from models import db, User, Role, Country
    from demo_accounts import DEMO_ACCOUNTS, DEMO_PASSWORD

    app = create_app()
    with app.app_context():
        country = (Country.query.filter_by(name="Bangladesh").first()
                   or Country.query.filter_by(is_active=True).order_by(Country.id).first())
        pw_hash = generate_password_hash(DEMO_PASSWORD)
        created = updated = 0
        for _group, username, label, _icon, role_name, extra in DEMO_ACCOUNTS:
            user = User.query.filter_by(username=username).first()
            if user is None:
                user = User(username=username, email=f"{username}@test.local")
                db.session.add(user)
                created += 1
            else:
                updated += 1
            user.full_name = f"Test {label}"
            user.role = Role[role_name]
            user.agent_level = extra.get("agent_level")
            user.password_hash = pw_hash
            user.is_active = True
            if country is not None and user.country_id is None:
                user.country_id = country.id
        db.session.commit()
        print(f"Test accounts: {created} created, {updated} refreshed. Password: {DEMO_PASSWORD}")


if __name__ == "__main__":
    main()
