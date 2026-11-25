# Anotações

## app/main.py
- sync def lifespan(app: FastAPI):
    - create_db_and_tables()
        - SQLModel.metadata.create_all(engine)
            - engine = sqlmodel.create_engine() -> Engine