# app/schemas/generation_reading.py
"""Schemas da leitura de geração de energia."""

from datetime import date

from pydantic import field_validator
from sqlmodel import Field, SQLModel

from app.models import GenerationReadingBase
from app import messages


class GenerationReadingCreate(GenerationReadingBase):
    """Dados necessários para registrar uma leitura de geração.

    Herda de `GenerationReadingBase` os campos `reading_date`,
    `energy_kwh` e `notes`, com suas validações. Como as leituras têm
    rota própria (`/generation-readings`), a instalação é informada no corpo.

    Attributes:
        solar_plant_id: Identificador da instalação à qual a leitura pertence.
    """

    solar_plant_id: int


class GenerationReadingUpdate(SQLModel):
    """Dados para atualização parcial de uma leitura.

    Todos os campos são opcionais. A instalação da leitura não pode ser alterada.
    `reading_date` e `energy_kwh` não aceitam `null`; `notes` aceita, o que
    permite limpar as observações. Use `model_dump(exclude_unset=True)`
    para alterar somente o que o cliente enviou.

    Attributes:
        reading_date: Nova data da leitura.
        energy_kwh: Nova energia gerada, em kWh (não negativa).
        notes: Novas observações livres (até 500 caracteres).
    """

    reading_date: date | None = None
    energy_kwh: float | None = Field(default=None, ge=0)
    notes: str | None = Field(default=None, max_length=500)

    @field_validator("reading_date", "energy_kwh")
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


class GenerationReadingRead(GenerationReadingBase):
    """Leitura devolvida pela API.

    Attributes:
        id: Identificador único da leitura.
        solar_plant_id: Identificador da instalação à qual a leitura pertence.
    """

    id: int
    solar_plant_id: int
