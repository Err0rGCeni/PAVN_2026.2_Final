# app/routers/__init__.py
"""Routers da API, reunidos em um único `api_router`."""

from fastapi import APIRouter

from . import generation_readings, solar_plants, solar_radiation


api_router = APIRouter()
api_router.include_router(solar_plants.router)
api_router.include_router(generation_readings.router)
api_router.include_router(solar_radiation.router)

__all__ = ["api_router"]