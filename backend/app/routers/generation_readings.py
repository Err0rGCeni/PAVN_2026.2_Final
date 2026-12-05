# app/routers/generation_readings.py
"""Rotas CRUD da leitura diária de geração."""

from collections.abc import Sequence
from datetime import date
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, col, select

from app.deps import SessionDep
from app.models import GenerationReading, SolarPlant
from app.schemas import (
    GenerationReadingCreate,
    GenerationReadingRead,
    GenerationReadingUpdate,
)
from app import messages

router = APIRouter(prefix="/generation-readings", tags=[messages.TAG_GENERATION_READINGS])


def get_reading_or_404(session: Session, reading_id: int) -> GenerationReading:
    """Busca uma leitura pelo id.

    Raises:
        HTTPException: 404 se a leitura não existir.
    """
    reading = session.get(GenerationReading, reading_id)
    if reading is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, messages.READING_NOT_FOUND)
    return reading


def save_reading(session: Session, reading: GenerationReading) -> GenerationReading:
    """Grava a leitura e devolve o registro atualizado.

    Raises:
        HTTPException: 409 se a instalação já tiver uma leitura na mesma data.
    """
    session.add(reading)
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT, messages.READING_DUPLICATE_DATE
        ) from error
    session.refresh(reading)
    return reading


@router.post("/", response_model=GenerationReadingRead, status_code=status.HTTP_201_CREATED)
def create_generation_reading(
    reading_in: GenerationReadingCreate, session: SessionDep
) -> GenerationReading:
    """Registra a leitura diária de uma instalação."""
    if session.get(SolarPlant, reading_in.solar_plant_id) is None:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, messages.READING_PLANT_NOT_FOUND
        )

    reading = GenerationReading.model_validate(reading_in)
    return save_reading(session, reading)


@router.get("/", response_model=list[GenerationReadingRead])
def list_generation_readings(
    session: SessionDep,
    solar_plant_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
) -> Sequence[GenerationReading]:
    """Lista as leituras em ordem de data, com filtros opcionais por instalação e período."""
    if start_date is not None and end_date is not None and start_date > end_date:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, messages.READING_INVERTED_PERIOD
        )

    statement = select(GenerationReading)
    if solar_plant_id is not None:
        statement = statement.where(GenerationReading.solar_plant_id == solar_plant_id)
    if start_date is not None:
        statement = statement.where(col(GenerationReading.reading_date) >= start_date)
    if end_date is not None:
        statement = statement.where(col(GenerationReading.reading_date) <= end_date)

    statement = (
        statement.order_by(col(GenerationReading.reading_date), col(GenerationReading.id))
        .offset(offset)
        .limit(limit)
    )
    return session.exec(statement).all()


@router.get("/{reading_id}", response_model=GenerationReadingRead)
def read_generation_reading(reading_id: int, session: SessionDep) -> GenerationReading:
    """Devolve uma leitura pelo id."""
    return get_reading_or_404(session, reading_id)


@router.patch("/{reading_id}", response_model=GenerationReadingRead)
def update_generation_reading(
    reading_id: int, reading_in: GenerationReadingUpdate, session: SessionDep
) -> GenerationReading:
    """Atualiza parcialmente uma leitura (somente os campos enviados)."""
    reading = get_reading_or_404(session, reading_id)
    reading.sqlmodel_update(reading_in.model_dump(exclude_unset=True))
    return save_reading(session, reading)


@router.delete("/{reading_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_generation_reading(reading_id: int, session: SessionDep) -> None:
    """Exclui uma leitura."""
    reading = get_reading_or_404(session, reading_id)
    session.delete(reading)
    session.commit()