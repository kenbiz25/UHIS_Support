"""Local-dev test accounts, one per cadre, for exercising role-based flows end to end.

Seeded by `python seed_test_accounts.py` and shown as one-click sign-in buttons on
the login page ONLY when the app runs in debug mode or SHOW_DEMO_LOGINS=1.
Never seed these into a production database.
"""

DEMO_PASSWORD = "Test@1234"

# group, username, label, icon, role name, extra attrs
#   agent_level -> Role.AGENT tier (1-4)
DEMO_ACCOUNTS = [
    ("Platform", "test_superadmin", "Super Admin", "fa-crown", "SUPER_ADMIN", {}),
    ("Platform", "test_admin", "Admin", "fa-user-shield", "ADMIN", {}),

    ("Agents", "test_agent", "Agent L1", "fa-headset", "AGENT", {"agent_level": 1}),
    ("Agents", "test_agent_l2", "Agent L2", "fa-headset", "AGENT", {"agent_level": 2}),
    ("Agents", "test_agent_l3", "Agent L3", "fa-headset", "AGENT", {"agent_level": 3}),
    ("Agents", "test_agent_l4", "Agent L4", "fa-headset", "AGENT", {"agent_level": 4}),

    ("Field", "test_reporter", "Reporter", "fa-user-pen", "REPORTER", {}),
    ("Field", "test_viewer", "Viewer", "fa-eye", "VIEWER", {}),
]
