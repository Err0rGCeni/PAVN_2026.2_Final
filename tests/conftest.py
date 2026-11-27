# tests/conftest.py
"""Fixtures (ambiente/recursos) compartilhados pelos testes."""

from collections.abc import Callable, Iterator
from datetime import date

import pytest
from sqlalchemy.engine import Engine
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine
from fastapi.testclient import TestClient

from app import models  # noqa: F401  (registra as tabelas no metadata)
from app.db import database, get_session  # noqa: F401  (registra o PRAGMA foreign_keys=ON)
from app.models import GenerationReading, SolarPlant
from app.main import app


@pytest.fixture(name="engine")
def engine_fixture() -> Iterator[Engine]:
    """Fornece um engine SQLite em memória, isolado por teste."""
    engine = create_engine(
        "sqlite://",
        # Permite compartilhar a mesma conexão em memória entre threads do teste.
        connect_args={"check_same_thread": False},
        # Mantém uma única conexão, para o banco continuar vivo até o fim do teste.
        poolclass=StaticPool,
    )
    yield engine
    engine.dispose()

@pytest.fixture(name="make_reading")
def make_reading_fixture(plant: SolarPlant) -> Callable[..., GenerationReading]:
    """Fornece uma função que cria leituras, por padrão vinculadas à instalação `plant`."""
    assert plant.id is not None  # restringe `int | None` para `int`
    plant_id = plant.id

    def _make_reading(
        *,
        reading_date: date = date(2026, 11, 20),
        energy_kwh: float = 18.4,
        solar_plant_id: int = plant_id,
    ) -> GenerationReading:
        return GenerationReading(
            reading_date=reading_date,
            energy_kwh=energy_kwh,
            solar_plant_id=solar_plant_id,
        )

    return _make_reading

@pytest.fixture(name="session")
def session_fixture(engine: Engine) -> Iterator[Session]:
    """Fornece uma sessão sobre o banco em memória, já com as tabelas criadas."""
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture(name="plant")
def plant_fixture(session: Session) -> SolarPlant:
    """Cadastra e devolve uma instalação de exemplo."""
    plant = SolarPlant(name="Bloco C", power_kwp=5.0, latitude=-3.73, longitude=-38.52)
    session.add(plant)
    session.commit()
    session.refresh(plant)
    return plant

@pytest.fixture(name="client")
def client_fixture(session: Session) -> Iterator[TestClient]:
    """Fornece um cliente HTTP da API que usa a sessão do banco em memória."""

    def get_session_override() -> Session:
        return session

    app.dependency_overrides[get_session] = get_session_override
    yield TestClient(app)
    app.dependency_overrides.clear()