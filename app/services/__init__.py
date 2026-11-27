# app/services/__init__.py
"""Integrações com serviços externos à API."""

from .open_meteo import (
    OPEN_METEO_TIMEOUT,
    OpenMeteoError,
    OpenMeteoTimeoutError,
    fetch_daily_radiation,
)

__all__ = [
    "OPEN_METEO_TIMEOUT",
    "OpenMeteoError",
    "OpenMeteoTimeoutError",
    "fetch_daily_radiation",
]