# app/routers/__init__.py
"""Routers da API, reunidos em um único `api_router`."""

from fastapi import APIRouter

from . import generation_readings, solar_plants

api_router = APIRouter()
api_router.include_router(solar_plants.router)
api_router.include_router(generation_readings.router)

__all__ = ["api_router"]