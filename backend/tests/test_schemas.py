# tests/test_schemas.py
"""Testes de validação dos schemas da API."""

from datetime import date

import pytest
from pydantic import ValidationError

from app.schemas import (
    GenerationReadingCreate,
    GenerationReadingUpdate,
    SolarPlantCreate,
    SolarPlantUpdate,
)

READING_DATE = date(2026, 11, 20)


@pytest.mark.parametrize("latitude", [-90.1, 90.1])
def test_solar_plant_rejects_invalid_latitude(latitude: float) -> None:
    with pytest.raises(ValidationError):
        SolarPlantCreate(name="Bloco C", power_kwp=5.0, latitude=latitude, longitude=0)


def test_generation_reading_rejects_negative_energy() -> None:
    with pytest.raises(ValidationError):
        GenerationReadingCreate(reading_date=READING_DATE, energy_kwh=-1, solar_plant_id=1)


def test_generation_reading_rejects_long_notes() -> None:
    with pytest.raises(ValidationError):
        GenerationReadingCreate(
            reading_date=READING_DATE, energy_kwh=10, notes="x" * 501, solar_plant_id=1
        )


def test_update_dumps_only_sent_fields() -> None:
    payload = SolarPlantUpdate(name="Novo nome")
    assert payload.model_dump(exclude_unset=True) == {"name": "Novo nome"}


@pytest.mark.parametrize("field", ["name", "power_kwp", "latitude", "longitude"])
def test_solar_plant_update_rejects_null(field: str) -> None:
    with pytest.raises(ValidationError):
        SolarPlantUpdate.model_validate({field: None})


@pytest.mark.parametrize("field", ["reading_date", "energy_kwh"])
def test_generation_reading_update_rejects_null(field: str) -> None:
    with pytest.raises(ValidationError):
        GenerationReadingUpdate.model_validate({field: None})


def test_generation_reading_update_allows_clearing_notes() -> None:
    payload = GenerationReadingUpdate.model_validate({"notes": None})
    assert payload.model_dump(exclude_unset=True) == {"notes": None}
