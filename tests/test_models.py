# tests/test_models.py
"""Testes do relacionamento entre usina e leituras."""
from datetime import date

from sqlmodel import Session, select

from app.models import GenerationReading, SolarPlant


def test_deleting_plant_deletes_its_readings(session: Session) -> None:
    plant = SolarPlant(name="Bloco C", power_kwp=5.0, latitude=-3.73, longitude=-38.52)
    plant.readings.append(
        GenerationReading(reading_date=date(2026, 11, 20), energy_kwh=18.4)
    )
    session.add(plant)
    session.commit()

    session.delete(plant)
    session.commit()

    assert session.exec(select(GenerationReading)).all() == []