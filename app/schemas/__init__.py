# app/schemas/__init__.py
"""Schemas de entrada e saída da API.

Separam o contrato HTTP (o que o cliente envia e recebe) dos modelos de
tabela definidos em `app.models`.
"""

from .generation_reading import (
    GenerationReadingCreate,
    GenerationReadingRead,
    GenerationReadingUpdate,
)
from .solar_plant import SolarPlantCreate, SolarPlantRead, SolarPlantUpdate
from .solar_radiation import DailySolarRadiation, SolarRadiationRead

__all__ = [
    "GenerationReadingCreate",
    "GenerationReadingRead",
    "GenerationReadingUpdate",
    "SolarPlantCreate",
    "SolarPlantRead",
    "SolarPlantUpdate",
    "DailySolarRadiation",
    "SolarRadiationRead"
]
