# app/models/generation_reading.py
"""Modelo da leitura de geração de energia."""

from datetime import date
from typing import TYPE_CHECKING, Optional

from sqlalchemy import UniqueConstraint
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from .solar_plant import SolarPlant


class GenerationReadingBase(SQLModel):
    """Campos comuns da leitura, compartilhados entre a tabela e os schemas.

    As restrições só são validadas quando a classe **não** é uma tabela
    (por exemplo, em `GenerationReadingCreate`).

    Attributes:
        reading_date: Dia a que a leitura se refere.
        energy_kwh: Energia gerada no dia, em kWh (não negativa).
        notes: Observações livres (até 500 caracteres).
    """

    reading_date: date
    energy_kwh: float = Field(ge=0)
    notes: str | None = Field(default=None, max_length=500)


class GenerationReading(GenerationReadingBase, table=True):
    """Tabela `generation_reading`.

    Cada instalação pode ter no máximo uma leitura por dia, garantido pela
    restrição única `uq_reading_plant_date`.

    Attributes:
        id: Chave primária, gerada pelo banco.
        solar_plant_id: Instalação dona da leitura. A leitura é excluída junto
            com a instalação, tanto pelo ORM quanto pelo próprio banco.
        solar_plant: Objeto da instalação relacionada.
    """

    __tablename__ = "generation_reading"  # type: ignore[assignment]
    __table_args__ = (
        UniqueConstraint("solar_plant_id", "reading_date", name="uq_reading_plant_date"),
    )

    id: int | None = Field(default=None, primary_key=True)
    solar_plant_id: int = Field(foreign_key="solar_plant.id", ondelete="CASCADE")

    # `Optional[...]` em vez de `"SolarPlant" | None`: o Python avalia a
    # anotação em tempo de execução, e `str | None` gera TypeError.
    solar_plant: Optional["SolarPlant"] = Relationship(  # noqa: UP045
        back_populates="readings",
    )
