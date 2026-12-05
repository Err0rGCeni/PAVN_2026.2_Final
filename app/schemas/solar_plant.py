# app/schemas/solar_plant.py
"""Schemas da instalação fotovoltaica."""

from pydantic import field_validator
from sqlmodel import Field, SQLModel

from app.models import SolarPlantBase
from app import messages


class SolarPlantCreate(SolarPlantBase):
    """Dados necessários para cadastrar uma instalação.

    Herda de `SolarPlantBase` os campos `name`, `power_kwp`, `latitude`
    e `longitude`, com suas validações.
    """


class SolarPlantUpdate(SQLModel):
    """Dados para atualização parcial de uma instalação.

    Todos os campos são opcionais, mas nenhum aceita `null`: omitir o campo
    para mantê-lo. Ao aplicar a atualização, usar
    `model_dump(exclude_unset=True)` para alterar somente o que o cliente
    enviou.

    Attributes:
        name: Novo nome da instalação (1 a 100 caracteres).
        power_kwp: Nova potência instalada, em kWp (maior que zero).
        latitude: Nova latitude em graus decimais, entre -90 e 90.
        longitude: Nova longitude em graus decimais, entre -180 e 180.
    """

    name: str | None = Field(default=None, min_length=1, max_length=100)
    power_kwp: float | None = Field(default=None, gt=0)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("name", "power_kwp", "latitude", "longitude")
    @classmethod
    def reject_null(cls, value: object) -> object:
        """Impede que campos obrigatórios sejam limpos com `null`.

        Só é executado quando o campo é enviado; o valor padrão não passa
        por aqui.

        Raises:
            ValueError: se o cliente enviar `null` explicitamente.
        """
        if value is None:
            raise ValueError(messages.VALIDATION_NOT_NULL)
        return value


class SolarPlantRead(SolarPlantBase):
    """instalação devolvida pela API.

    Attributes:
        id: Identificador único da instalação.
    """

    id: int
