# app/models/generation_reading.py
"""Modelo da leitura de geração de energia de uma usina."""
from datetime import date
from typing import TYPE_CHECKING, Optional

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from .solar_plant import SolarPlant


class GenerationReadingBase(SQLModel):
    """Campos compartilhados entre a tabela e os schemas da API.

    Attributes:
        reading_date: Data da leitura.
        energy_kwh: Energia gerada na data, em kWh (não negativa).
        notes: Observações livres (opcional), como "dia nublado".
    """

    reading_date: date = Field(index=True, description="Data da leitura")
    energy_kwh: float = Field(ge=0, description="Energia gerada na data, em kWh")
    notes: str | None = Field(default=None, description="Observações livres")


class GenerationReading(GenerationReadingBase, table=True):
    """Leitura de geração de energia de uma usina em uma data.

    Attributes:
        id: Identificador único, gerado pelo banco.
        solar_plant_id: Chave estrangeira para `solar_plant.id`.
        solar_plant: Usina à qual a leitura pertence.

    Os demais campos (`reading_date`, `energy_kwh`, `notes`) são herdados
    de `GenerationReadingBase`.
    """

    __tablename__ = "generation_reading"  # type: ignore[assignment]

    id: int | None = Field(default=None, primary_key=True)
    solar_plant_id: int | None = Field(
        default=None,
        foreign_key="solar_plant.id",
        index=True,
        nullable=False,
    )

    # Optional["..."] para referência adiantada.
    solar_plant: Optional["SolarPlant"] = Relationship(back_populates="readings")