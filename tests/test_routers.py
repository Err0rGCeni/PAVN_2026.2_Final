# tests/test_routers.py
"""Testes das rotas CRUD de instalações e leituras."""

from collections.abc import Callable
from datetime import date
from typing import Any

from fastapi import status
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.models import GenerationReading, SolarPlant

ReadingFactory = Callable[..., GenerationReading]

PLANT_PAYLOAD: dict[str, Any] = {
    "name": "Bloco A",
    "power_kwp": 7.5,
    "latitude": -3.73,
    "longitude": -38.52,
}

# ========== Instalações ==========

def test_create_solar_plant(client: TestClient) -> None:
    response = client.post("/solar-plants/", json=PLANT_PAYLOAD)

    assert response.status_code == status.HTTP_201_CREATED
    body = response.json()
    assert body["id"] is not None
    assert PLANT_PAYLOAD.items() <= body.items()  # devolve todos os campos enviados


def test_create_solar_plant_rejects_invalid_latitude(client: TestClient) -> None:
    response = client.post("/solar-plants/", json=PLANT_PAYLOAD | {"latitude": 91})

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_list_solar_plants_paginates(client: TestClient, plant: SolarPlant) -> None:
    client.post("/solar-plants/", json=PLANT_PAYLOAD)

    response = client.get("/solar-plants/", params={"limit": 1})

    assert response.status_code == status.HTTP_200_OK
    assert [item["id"] for item in response.json()] == [plant.id]


def test_list_solar_plants_rejects_limit_above_maximum(client: TestClient) -> None:
    response = client.get("/solar-plants/", params={"limit": 101})

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_read_solar_plant(client: TestClient, plant: SolarPlant) -> None:
    response = client.get(f"/solar-plants/{plant.id}")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["name"] == plant.name


def test_read_solar_plant_not_found(client: TestClient) -> None:
    response = client.get("/solar-plants/999")

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_solar_plant_changes_only_sent_fields(
    client: TestClient, plant: SolarPlant
) -> None:
    original_power = plant.power_kwp

    response = client.patch(f"/solar-plants/{plant.id}", json={"name": "Bloco B"})

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["name"] == "Bloco B"
    assert response.json()["power_kwp"] == original_power


def test_update_solar_plant_rejects_null(client: TestClient, plant: SolarPlant) -> None:
    response = client.patch(f"/solar-plants/{plant.id}", json={"name": None})

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_update_solar_plant_not_found(client: TestClient) -> None:
    response = client.patch("/solar-plants/999", json={"name": "Bloco B"})

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_delete_solar_plant(client: TestClient, plant: SolarPlant) -> None:
    plant_id = plant.id

    response = client.delete(f"/solar-plants/{plant_id}")

    assert response.status_code == status.HTTP_204_NO_CONTENT
    assert client.get(f"/solar-plants/{plant_id}").status_code == status.HTTP_404_NOT_FOUND


def test_delete_solar_plant_removes_its_readings(
    client: TestClient, session: Session, plant: SolarPlant, make_reading: ReadingFactory
) -> None:
    plant_id = plant.id
    session.add(make_reading())
    session.commit()

    client.delete(f"/solar-plants/{plant_id}")

    response = client.get("/generation-readings/", params={"solar_plant_id": plant_id})
    assert response.json() == []


def test_delete_solar_plant_not_found(client: TestClient) -> None:
    response = client.delete("/solar-plants/999")

    assert response.status_code == status.HTTP_404_NOT_FOUND

# ========== Leituras ==========

def test_create_generation_reading(client: TestClient, plant: SolarPlant) -> None:
    payload = {"solar_plant_id": plant.id, "reading_date": "2026-11-20", "energy_kwh": 18.4}

    response = client.post("/generation-readings/", json=payload)

    assert response.status_code == status.HTTP_201_CREATED
    body = response.json()
    assert body["id"] is not None
    assert body["notes"] is None
    assert payload.items() <= body.items()


def test_create_generation_reading_with_unknown_plant(client: TestClient) -> None:
    payload = {"solar_plant_id": 999, "reading_date": "2026-11-20", "energy_kwh": 18.4}

    response = client.post("/generation-readings/", json=payload)

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_create_duplicate_generation_reading(client: TestClient, plant: SolarPlant) -> None:
    payload = {"solar_plant_id": plant.id, "reading_date": "2026-11-20", "energy_kwh": 18.4}
    client.post("/generation-readings/", json=payload)

    response = client.post("/generation-readings/", json=payload | {"energy_kwh": 20.0})

    assert response.status_code == status.HTTP_409_CONFLICT


def test_list_generation_readings_filters_by_period_in_date_order(
    client: TestClient, session: Session, plant: SolarPlant, make_reading: ReadingFactory
) -> None:
    session.add_all(
        [
            make_reading(reading_date=date(2026, 11, 22)),
            make_reading(reading_date=date(2026, 11, 21)),
            make_reading(reading_date=date(2026, 11, 20)),
        ]
    )
    session.commit()

    response = client.get(
        "/generation-readings/",
        params={"solar_plant_id": plant.id, "start_date": "2026-11-20", "end_date": "2026-11-21"},
    )

    assert response.status_code == status.HTTP_200_OK
    assert [item["reading_date"] for item in response.json()] == ["2026-11-20", "2026-11-21"]


def test_list_generation_readings_rejects_inverted_period(client: TestClient) -> None:
    response = client.get(
        "/generation-readings/",
        params={"start_date": "2026-11-21", "end_date": "2026-11-20"},
    )

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_read_generation_reading_not_found(client: TestClient) -> None:
    response = client.get("/generation-readings/999")

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_generation_reading_clears_notes(
    client: TestClient, session: Session, make_reading: ReadingFactory
) -> None:
    reading = make_reading()
    reading.notes = "Dia nublado"
    session.add(reading)
    session.commit()

    response = client.patch(f"/generation-readings/{reading.id}", json={"notes": None})

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["notes"] is None


def test_update_generation_reading_to_taken_date(
    client: TestClient, session: Session, make_reading: ReadingFactory
) -> None:
    reading = make_reading(reading_date=date(2026, 11, 21))
    session.add_all([make_reading(reading_date=date(2026, 11, 20)), reading])
    session.commit()

    response = client.patch(
        f"/generation-readings/{reading.id}", json={"reading_date": "2026-11-20"}
    )

    assert response.status_code == status.HTTP_409_CONFLICT


def test_delete_generation_reading(
    client: TestClient, session: Session, make_reading: ReadingFactory
) -> None:
    reading = make_reading()
    session.add(reading)
    session.commit()
    reading_id = reading.id

    response = client.delete(f"/generation-readings/{reading_id}")

    assert response.status_code == status.HTTP_204_NO_CONTENT
    assert (
        client.get(f"/generation-readings/{reading_id}").status_code
        == status.HTTP_404_NOT_FOUND
    )


def test_delete_generation_reading_not_found(client: TestClient) -> None:
    response = client.delete("/generation-readings/999")

    assert response.status_code == status.HTTP_404_NOT_FOUND