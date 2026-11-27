# app/models/solar_plant.py
"""Modelo da instalação fotovoltaica."""

from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from .generation_reading import GenerationReading


class SolarPlantBase(SQLModel):
    """Campos comuns da instalação, compartilhados entre a tabela e os schemas.

    As restrições só são validadas quando a classe **não** é uma tabela
    (por exemplo, em `SolarPlantCreate`).

    Attributes:
        name: Nome de identificação da instalação (1 a 100 caracteres).
        power_kwp: Potência instalada, em kWp (maior que zero).
        latitude: Latitude em graus decimais, entre -90 e 90.
        longitude: Longitude em graus decimais, entre -180 e 180.
    """

    name: str = Field(min_length=1, max_length=100)
    power_kwp: float = Field(gt=0)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class SolarPlant(SolarPlantBase, table=True):
    """Tabela `solar_plant`.

    Attributes:
        id: Chave primária, gerada pelo banco.
        readings: Leituras de geração da instalação. São excluídas junto com ela.
    """

    __tablename__ = "solar_plant"  # type: ignore[assignment]

    id: int | None = Field(default=None, primary_key=True)

    readings: list["GenerationReading"] = Relationship(
        back_populates="solar_plant",
        cascade_delete=True,
    )
