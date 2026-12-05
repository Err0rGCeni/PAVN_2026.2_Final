# app/services/open_meteo.py
"""Cliente da API Open-Meteo para radiação solar diária.

Consulta a previsão diária no endpoint `/v1/forecast` e converte as
unidades para as usadas no projeto:

- radiação: MJ/m² -> kWh/m² (1 kWh = 3,6 MJ);
- insolação: segundos -> horas.
"""

from datetime import date

import httpx

from app.schemas.solar_radiation import DailySolarRadiation
from app import messages

OPEN_METEO_FORECAST_URL: str = "https://api.open-meteo.com/v1/forecast"
OPEN_METEO_TIMEOUT: httpx.Timeout = httpx.Timeout(10.0, connect=5.0)
DAILY_VARIABLES: tuple[str, ...] = ("shortwave_radiation_sum", "sunshine_duration")

MJ_PER_KWH: float = 3.6
SECONDS_PER_HOUR: float = 3600.0


class OpenMeteoError(Exception):
    """Falha ao consultar a Open-Meteo ou ao interpretar sua resposta."""


class OpenMeteoTimeoutError(OpenMeteoError):
    """A Open-Meteo não respondeu dentro do tempo limite."""


def _convert(value: float | None, divisor: float) -> float | None:
    """Divide o valor pelo fator de conversão, preservando `None`.

    A Open-Meteo devolve `null` em dias sem dado disponível.

    Args:
        value: Valor original, ou `None`.
        divisor: Fator de conversão de unidade.

    Returns:
        float | None: valor convertido e arredondado em 2 casas, ou `None`.
    """
    return None if value is None else round(value / divisor, 2)


def fetch_daily_radiation(
    client: httpx.Client,
    latitude: float,
    longitude: float,
    *,
    past_days: int,
    forecast_days: int,
) -> list[DailySolarRadiation]:
    """Consulta a radiação solar diária em uma coordenada.

    Args:
        client: Cliente HTTP (injetado, o que permite simulá-lo nos testes).
        latitude: Latitude em graus decimais.
        longitude: Longitude em graus decimais.
        past_days: Quantidade de dias anteriores a hoje (0 a 92).
        forecast_days: Quantidade de dias de previsão, contando hoje (0 a 16).

    Returns:
        list[DailySolarRadiation]: um item por dia, em ordem cronológica.

    Raises:
        OpenMeteoTimeoutError: se a API não responder a tempo.
        OpenMeteoError: em falha de conexão, resposta de erro ou JSON inesperado.
    """
    params: dict[str, str | int | float] = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": ",".join(DAILY_VARIABLES),
        # "auto" usa o fuso da coordenada, alinhando os dias às datas das leituras.
        "timezone": "auto",
        "past_days": past_days,
        "forecast_days": forecast_days,
    }

    # TimeoutException herda de HTTPError, por isso precisa vir primeiro.
    try:
        response = client.get(OPEN_METEO_FORECAST_URL, params=params)
        response.raise_for_status()
    except httpx.TimeoutException as error:
        raise OpenMeteoTimeoutError(messages.OPEN_METEO_TIMEOUT_MESSAGE) from error
    except httpx.HTTPError as error:
        raise OpenMeteoError(messages.OPEN_METEO_REQUEST_FAILED) from error

    try:
        daily = response.json()["daily"]
        return [
            DailySolarRadiation(
                day=date.fromisoformat(day),
                radiation_kwh_m2=_convert(radiation, MJ_PER_KWH),
                sunshine_hours=_convert(sunshine, SECONDS_PER_HOUR),
            )
            for day, radiation, sunshine in zip(
                daily["time"],
                daily["shortwave_radiation_sum"],
                daily["sunshine_duration"],
                strict=True,  # listas paralelas de tamanhos diferentes -> ValueError
            )
        ]
    except (ValueError, KeyError, TypeError) as error:
        raise OpenMeteoError(messages.OPEN_METEO_INVALID_RESPONSE) from error