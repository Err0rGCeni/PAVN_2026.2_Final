# app/messages.py
"""Textos exibidos pela API, reunidos em um único lugar.

Contém mensagens de erro, de validação, de log e os textos da documentação
interativa (`/docs`). Os nomes das constantes seguem o padrão
`<CONTEXTO>_<SITUAÇÃO>` para facilitar a busca no código.

Docstrings, comentários e configurações não pertencem a este módulo.
"""

from typing import Final

# ========== Aplicação ==========

API_TITLE: Final = "Monitoramento de Geração Solar"
API_DESCRIPTION: Final = "API para cadastro de instalações fotovoltaicas e registro da geração"
API_HEALTH_STATUS: Final = "API de Monitoramento Solar ativa"
LOG_SHUTDOWN: Final = "~=~= Encerrando a aplicação... ~=~="

# ========== Tags da documentação ==========

TAG_SOLAR_PLANTS: Final = "Instalações"
TAG_GENERATION_READINGS: Final = "Leituras"
TAG_SOLAR_RADIATION: Final = "Radiação solar"

# ========== Validação ==========

VALIDATION_NOT_NULL: Final = "este campo não pode ser nulo"

# ========== Instalações ==========

PLANT_NOT_FOUND: Final = "Instalação não encontrada"

# ========== Leituras ==========

READING_NOT_FOUND: Final = "Leitura não encontrada"
READING_PLANT_NOT_FOUND: Final = "Instalação informada não existe"
READING_DUPLICATE_DATE: Final = "Esta instalação já possui uma leitura nesta data"
READING_INVERTED_PERIOD: Final = "start_date deve ser anterior ou igual a end_date"

# ========== Radiação solar (Open-Meteo) ==========

RADIATION_EMPTY_PERIOD: Final = "past_days e forecast_days não podem ser ambos zero"
OPEN_METEO_TIMEOUT_MESSAGE: Final = "A Open-Meteo não respondeu a tempo"
OPEN_METEO_REQUEST_FAILED: Final = "Falha ao consultar a Open-Meteo"
OPEN_METEO_INVALID_RESPONSE: Final = "Resposta inesperada da Open-Meteo"