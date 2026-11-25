# app/models/__init__.py
"""Modelos SQLModel da aplicação.

Importar este pacote registra todas as tabelas em `SQLModel.metadata`, o que
deve ocorrer antes de chamar `create_db_and_tables()`.
"""

from .generation_reading import GenerationReading, GenerationReadingBase
from .solar_plant import SolarPlant, SolarPlantBase

__all__ = [
    "GenerationReading",
    "GenerationReadingBase",
    "SolarPlant",
    "SolarPlantBase",
]