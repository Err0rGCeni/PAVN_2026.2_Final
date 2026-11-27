# app/schemas/solar_radiation.py
"""Schemas da consulta de radiação solar (Open-Meteo)."""

from datetime import date

from sqlmodel import SQLModel


class DailySolarRadiation(SQLModel):
    """Radiação solar de um dia no local da instalação.

    Attributes:
        day: Dia a que os valores se referem (fuso local da coordenada).
        radiation_kwh_m2: Irradiação diária em kWh/m², numericamente igual
            às horas de sol pleno (HSP). `None` se a API não tiver o dado.
        sunshine_hours: Duração do brilho do sol, em horas. `None` se a API
            não tiver o dado.
    """

    day: date
    radiation_kwh_m2: float | None = None
    sunshine_hours: float | None = None


class SolarRadiationRead(SQLModel):
    """Resposta da consulta de radiação de uma instalação.

    Attributes:
        solar_plant_id: Usina consultada.
        latitude: Latitude usada na consulta.
        longitude: Longitude usada na consulta.
        days: Valores diários, em ordem cronológica.
    """

    solar_plant_id: int
    latitude: float
    longitude: float
    days: list[DailySolarRadiation]