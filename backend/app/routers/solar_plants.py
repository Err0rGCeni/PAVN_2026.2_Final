# app/routers/solar_plants.py
"""Rotas CRUD da instalação fotovoltaica."""

from collections.abc import Sequence
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlmodel import Session, col, select

from app.deps import SessionDep
from app.models import SolarPlant
from app.schemas import SolarPlantCreate, SolarPlantRead, SolarPlantUpdate
from app import messages


router = APIRouter(prefix="/solar-plants", tags=[messages.TAG_SOLAR_PLANTS])

def get_plant_or_404(session: Session, plant_id: int) -> SolarPlant:
    """Busca uma instalação pelo id.

    Raises:
        HTTPException: 404 se a instalação não existir.
    """
    plant = session.get(SolarPlant, plant_id)
    if plant is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, messages.PLANT_NOT_FOUND)
    return plant


@router.post("/", response_model=SolarPlantRead, status_code=status.HTTP_201_CREATED)
def create_solar_plant(plant_in: SolarPlantCreate, session: SessionDep) -> SolarPlant:
    """Cadastra uma nova instalação."""
    plant = SolarPlant.model_validate(plant_in)
    session.add(plant)
    session.commit()
    session.refresh(plant)
    return plant


@router.get("/", response_model=list[SolarPlantRead])
def list_solar_plants(
    session: SessionDep,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
) -> Sequence[SolarPlant]:
    """Lista as instalações cadastradas em ordem de id, com paginação."""
    statement = select(SolarPlant).order_by(col(SolarPlant.id)).offset(offset).limit(limit)
    return session.exec(statement).all()


@router.get("/{plant_id}", response_model=SolarPlantRead)
def read_solar_plant(plant_id: int, session: SessionDep) -> SolarPlant:
    """Devolve uma instalação pelo id."""
    return get_plant_or_404(session, plant_id)


@router.patch("/{plant_id}", response_model=SolarPlantRead)
def update_solar_plant(
    plant_id: int, plant_in: SolarPlantUpdate, session: SessionDep
) -> SolarPlant:
    """Atualiza parcialmente uma instalação (somente os campos enviados)."""
    plant = get_plant_or_404(session, plant_id)
    plant.sqlmodel_update(plant_in.model_dump(exclude_unset=True))
    session.add(plant)
    session.commit()
    session.refresh(plant)
    return plant


@router.delete("/{plant_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_solar_plant(plant_id: int, session: SessionDep) -> None:
    """Exclui uma instalação e, em cascata, todas as suas leituras."""
    plant = get_plant_or_404(session, plant_id)
    session.delete(plant)
    session.commit()