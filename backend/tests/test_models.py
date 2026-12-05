# tests/test_models.py
"""Testes das tabelas, restrições e relacionamento entre instalação e leituras."""

from collections.abc import Callable
from datetime import date

import pytest
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.models import GenerationReading, SolarPlant

ReadingFactory = Callable[..., GenerationReading]


def test_deleting_plant_deletes_its_readings(
    session: Session, plant: SolarPlant, make_reading: ReadingFactory
) -> None:
    """Cascata pelo ORM (`cascade_delete=True`)."""
    session.add(make_reading())
    session.commit()

    session.delete(plant)
    session.commit()

    assert session.exec(select(GenerationReading)).all() == []


def test_database_cascades_plant_deletion(
    session: Session, plant: SolarPlant, make_reading: ReadingFactory
) -> None:
    """Cascata pelo próprio banco (`ON DELETE CASCADE`), sem passar pelo ORM."""
    session.add(make_reading())
    session.commit()

    session.connection().exec_driver_sql("DELETE FROM solar_plant WHERE id = ?", (plant.id,))
    session.commit()
    session.expire_all()

    assert session.exec(select(GenerationReading)).all() == []


def test_reading_with_unknown_plant_is_rejected(
    session: Session, make_reading: ReadingFactory
) -> None:
    session.add(make_reading(solar_plant_id=999))

    with pytest.raises(IntegrityError):
        session.commit()


def test_plant_cannot_have_two_readings_on_same_day(
    session: Session, make_reading: ReadingFactory
) -> None:
    session.add(make_reading())
    session.commit()

    session.add(make_reading(energy_kwh=20.0))
    with pytest.raises(IntegrityError):
        session.commit()


def test_plant_can_have_readings_on_different_days(
    session: Session, make_reading: ReadingFactory
) -> None:
    session.add_all([make_reading(), make_reading(reading_date=date(2026, 11, 21))])
    session.commit()

    assert len(session.exec(select(GenerationReading)).all()) == 2


def test_different_plants_can_share_reading_date(
    session: Session, make_reading: ReadingFactory
) -> None:
    other_plant = SolarPlant(name="Bloco D", power_kwp=3.0, latitude=-3.74, longitude=-38.52)
    session.add(other_plant)
    session.commit()
    assert other_plant.id is not None

    session.add_all([make_reading(), make_reading(solar_plant_id=other_plant.id)])
    session.commit()

    assert len(session.exec(select(GenerationReading)).all()) == 2