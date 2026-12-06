import importlib
import os

import httpx
from fastapi.testclient import TestClient


def test_player_registration_creates_player():
    db_path = "sqlite:///./test_registration.db"
    os.environ["DATABASE_URL"] = db_path

    import app.db.database as database_module
    import app.main as main_module

    database_module = importlib.reload(database_module)
    main_module = importlib.reload(main_module)

    client = TestClient(main_module.app)
    response = client.post(
        "/api/players/register",
        json={
            "name": "Pytest Player",
            "email": "pytest-player@example.com",
            "age": 22,
            "location": "Mumbai",
            "playing_role": "Bowler",
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "success"
    assert payload["data"]["email"] == "pytest-player@example.com"
