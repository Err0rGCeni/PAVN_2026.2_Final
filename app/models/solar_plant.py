# app/models/solar_plant.py
"""Modelo da usina solar (instalação fotovoltaica)."""
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from .generation_reading import GenerationReading


class SolarPlantBase(SQLModel):
    """Campos compartilhados entre a tabela e os schemas da API.

    Attributes:
        name: Nome da usina (1 a 100 caracteres).
        power_kwp: Potência instalada, em kWp (maior que zero).
        latitude: Latitude em graus decimais, entre -90 e 90.
        longitude: Longitude em graus decimais, entre -180 e 180.
    """

    name: str = Field(min_length=1, max_length=100, description="Nome da usina")
    power_kwp: float = Field(gt=0, description="Potência instalada, em kWp")
    latitude: float = Field(ge=-90, le=90, description="Latitude em graus decimais")
    longitude: float = Field(ge=-180, le=180, description="Longitude em graus decimais")


class SolarPlant(SolarPlantBase, table=True):
    """Usina solar cadastrada no sistema.

    Uma usina possui várias leituras de geração (relação 1:N). Ao excluir
    a usina pela sessão, suas leituras também são excluídas (cascata feita
    pelo ORM, não pelo SQLite).

    Attributes:
        id: Identificador único, gerado pelo banco.
        readings: Leituras de geração associadas a esta usina.

    Os demais campos (`name`, `power_kwp`, `latitude`, `longitude`) são
    herdados de `SolarPlantBase`.
    """

    __tablename__ = "solar_plant"  # type: ignore[assignment]

    id: int | None = Field(default=None, primary_key=True)

    readings: list["GenerationReading"] = Relationship(
        back_populates="solar_plant",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )