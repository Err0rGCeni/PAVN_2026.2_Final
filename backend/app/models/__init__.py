# app/models/__init__.py
"""Modelos de tabela do banco de dados.

Importar este pacote registra todas as tabelas no `SQLModel.metadata`,
o que é necessário antes de chamar `create_db_and_tables()`.
"""

from .generation_reading import GenerationReading, GenerationReadingBase
from .solar_plant import SolarPlant, SolarPlantBase

__all__ = [
    "GenerationReading",
    "GenerationReadingBase",
    "SolarPlant",
    "SolarPlantBase",
]
