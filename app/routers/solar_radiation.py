# app/routers/solar_radiation.py
"""Rota de consulta à radiação solar (Open-Meteo) no local de uma instalação fotovoltaica."""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status

from app.deps import HttpClientDep, SessionDep
from app.schemas import SolarRadiationRead
from app.services import OpenMeteoError, OpenMeteoTimeoutError, fetch_daily_radiation
from app import messages

from .solar_plants import get_plant_or_404

router = APIRouter(prefix="/solar-plants", tags=[messages.TAG_SOLAR_RADIATION])


@router.get("/{plant_id}/solar-radiation", response_model=SolarRadiationRead)
def read_solar_radiation(
    plant_id: int,
    session: SessionDep,
    http_client: HttpClientDep,
    past_days: Annotated[int, Query(ge=0, le=92)] = 7,
    forecast_days: Annotated[int, Query(ge=0, le=16)] = 1,
) -> SolarRadiationRead:
    """Consulta a radiação solar diária nas coordenadas da instalação.

    Raises:
        HTTPException: 422 se o período for vazio, 404 se a instalação não
            existir, 502 se a Open-Meteo falhar e 504 se ela não responder.
    """
    if past_days + forecast_days == 0:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            "past_days e forecast_days não podem ser ambos zero",
        )

    plant = get_plant_or_404(session, plant_id)

    try:
        days = fetch_daily_radiation(
            http_client,
            plant.latitude,
            plant.longitude,
            past_days=past_days,
            forecast_days=forecast_days,
        )
    except OpenMeteoTimeoutError as error:
        raise HTTPException(status.HTTP_504_GATEWAY_TIMEOUT, str(error)) from error
    except OpenMeteoError as error:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(error)) from error

    return SolarRadiationRead(
        solar_plant_id=plant_id,
        latitude=plant.latitude,
        longitude=plant.longitude,
        days=days,
    )