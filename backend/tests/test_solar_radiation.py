# tests/test_solar_radiation.py
"""Testes da consulta de radiação solar, com a Open-Meteo simulada."""

from collections.abc import Callable, Iterator
from typing import Any

import httpx
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from app.deps import get_http_client
from app.main import app
from app.models import SolarPlant

Handler = Callable[[httpx.Request], httpx.Response]
MockOpenMeteo = Callable[[Handler], list[httpx.Request]]

OPEN_METEO_PAYLOAD: dict[str, Any] = {
    "daily_units": {"shortwave_radiation_sum": "MJ/m²", "sunshine_duration": "s"},
    "daily": {
        "time": ["2026-11-14", "2026-11-15"],
        "shortwave_radiation_sum": [25.2, None],
        "sunshine_duration": [43200.0, None],
    },
}


def ok_handler(_request: httpx.Request) -> httpx.Response:
    return httpx.Response(status.HTTP_200_OK, json=OPEN_METEO_PAYLOAD)


@pytest.fixture(name="mock_open_meteo")
def mock_open_meteo_fixture() -> Iterator[MockOpenMeteo]:
    """Substitui o cliente HTTP por um que responde com o `handler` informado.

    A função devolvida retorna a lista das requisições recebidas, para que o
    teste confira os parâmetros enviados à API.
    """

    def _mock(handler: Handler) -> list[httpx.Request]:
        requests: list[httpx.Request] = []

        def recording_handler(request: httpx.Request) -> httpx.Response:
            requests.append(request)
            return handler(request)

        def override() -> Iterator[httpx.Client]:
            with httpx.Client(transport=httpx.MockTransport(recording_handler)) as client:
                yield client

        app.dependency_overrides[get_http_client] = override
        return requests

    yield _mock
    app.dependency_overrides.pop(get_http_client, None)


def url_for(plant_id: int | None) -> str:
    return f"/solar-plants/{plant_id}/solar-radiation"


def test_returns_converted_radiation(
    client: TestClient, plant: SolarPlant, mock_open_meteo: MockOpenMeteo
) -> None:
    mock_open_meteo(ok_handler)

    response = client.get(url_for(plant.id))

    assert response.status_code == status.HTTP_200_OK
    body = response.json()
    assert body["solar_plant_id"] == plant.id
    # 25,2 MJ/m² / 3,6 = 7 kWh/m²; 43200 s / 3600 = 12 h
    assert body["days"][0] == {
        "day": "2026-11-14",
        "radiation_kwh_m2": 7.0,
        "sunshine_hours": 12.0,
    }


def test_keeps_missing_values_as_null(
    client: TestClient, plant: SolarPlant, mock_open_meteo: MockOpenMeteo
) -> None:
    mock_open_meteo(ok_handler)

    day = client.get(url_for(plant.id)).json()["days"][1]

    assert day["radiation_kwh_m2"] is None
    assert day["sunshine_hours"] is None


def test_sends_plant_coordinates_and_period(
    client: TestClient, plant: SolarPlant, mock_open_meteo: MockOpenMeteo
) -> None:
    requests = mock_open_meteo(ok_handler)

    client.get(url_for(plant.id), params={"past_days": 3, "forecast_days": 1})

    params = requests[0].url.params
    assert params["latitude"] == str(plant.latitude)
    assert params["longitude"] == str(plant.longitude)
    assert params["daily"] == "shortwave_radiation_sum,sunshine_duration"
    assert params["past_days"] == "3"
    assert params["forecast_days"] == "1"


def test_unknown_plant_returns_404_without_calling_api(
    client: TestClient, mock_open_meteo: MockOpenMeteo
) -> None:
    requests = mock_open_meteo(ok_handler)

    response = client.get(url_for(999))

    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert requests == []


@pytest.mark.parametrize(
    "params",
    [
        {"past_days": 0, "forecast_days": 0},
        {"past_days": 93},
        {"forecast_days": 17},
        {"past_days": -1},
    ],
)
def test_rejects_invalid_period(
    client: TestClient, plant: SolarPlant, params: dict[str, int]
) -> None:
    response = client.get(url_for(plant.id), params=params)

    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def timeout_handler(request: httpx.Request) -> httpx.Response:
    raise httpx.ReadTimeout("tempo esgotado", request=request)


def connection_error_handler(request: httpx.Request) -> httpx.Response:
    raise httpx.ConnectError("sem conexão", request=request)


def api_error_handler(_request: httpx.Request) -> httpx.Response:
    return httpx.Response(
        status.HTTP_400_BAD_REQUEST, json={"error": True, "reason": "parâmetro inválido"}
    )


def missing_daily_handler(_request: httpx.Request) -> httpx.Response:
    return httpx.Response(status.HTTP_200_OK, json={"latitude": -3.73})


def mismatched_lists_handler(_request: httpx.Request) -> httpx.Response:
    daily = OPEN_METEO_PAYLOAD["daily"] | {"sunshine_duration": [43200.0]}
    return httpx.Response(status.HTTP_200_OK, json={"daily": daily})


@pytest.mark.parametrize(
    ("handler", "expected_status"),
    [
        (timeout_handler, status.HTTP_504_GATEWAY_TIMEOUT),
        (connection_error_handler, status.HTTP_502_BAD_GATEWAY),
        (api_error_handler, status.HTTP_502_BAD_GATEWAY),
        (missing_daily_handler, status.HTTP_502_BAD_GATEWAY),
        (mismatched_lists_handler, status.HTTP_502_BAD_GATEWAY),
    ],
)
def test_maps_open_meteo_failures(
    client: TestClient,
    plant: SolarPlant,
    mock_open_meteo: MockOpenMeteo,
    handler: Handler,
    expected_status: int,
) -> None:
    mock_open_meteo(handler)

    response = client.get(url_for(plant.id))

    assert response.status_code == expected_status