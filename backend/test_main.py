"""Run with: ..\ml\.venv\Scripts\python -m pytest"""
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)
SUNNY = dict(date="2026-05-10", sun=6.9, temp=34, temp_max=42, humidity=35, wind=3, rain=0)
RAINY = dict(date="2026-07-20", sun=3.4, temp=29, temp_max=32, humidity=85, wind=3.5, rain=18)


def ask(days, latitude=23.03):
    return client.post("/api/predict", json={"latitude": latitude, "days": days})


def test_health():
    assert client.get("/api/health").json() == {"ok": True}


def test_sunny_day_makes_more_than_rainy_day():
    sunny, rainy = ask([SUNNY, RAINY]).json()["units"]
    assert 4 < sunny < 7
    assert 1 < rainy < sunny


def test_wrong_weather_is_refused():
    assert ask([{**SUNNY, "sun": 50}]).status_code == 422
    assert ask([]).status_code == 422


def test_place_outside_india_is_refused():
    assert ask([SUNNY], latitude=60).status_code == 422
