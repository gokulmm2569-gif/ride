from datetime import datetime
from typing import Literal

import pymysql
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.core.settings import settings

health_router = APIRouter(prefix="/health", tags=["health"])
ride_router = APIRouter(prefix="/api", tags=["rides"])

class RideRequest(BaseModel):
    pickup: str = Field(min_length=2, max_length=120)
    destination: str = Field(min_length=2, max_length=120)
    ride_type: Literal["standard", "comfort", "xl"] = "standard"

class RideResponse(RideRequest):
    id: int
    status: str
    estimated_fare: float
    eta_minutes: int
    created_at: datetime


def connection():
    return pymysql.connect(
        host=settings.mysql_host,
        port=settings.mysql_port,
        user=settings.mysql_user,
        password=settings.mysql_password,
        database=settings.mysql_database,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
    )


def ensure_schema() -> None:
    try:
        with connection() as db, db.cursor() as cursor:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS rides (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    pickup VARCHAR(120) NOT NULL,
                    destination VARCHAR(120) NOT NULL,
                    ride_type VARCHAR(20) NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'searching',
                    estimated_fare DECIMAL(10,2) NOT NULL,
                    eta_minutes INT NOT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)
    except pymysql.MySQLError:
        pass


@health_router.get("/live")
def live() -> dict[str, str]:
    return {"status": "ok"}


@health_router.get("/ready")
def ready() -> dict[str, str]:
    try:
        with connection() as db, db.cursor() as cursor:
            cursor.execute("SELECT 1")
        return {"status": "ready"}
    except pymysql.MySQLError as error:
        raise HTTPException(status_code=503, detail="Database unavailable") from error


@ride_router.post("/rides", response_model=RideResponse, status_code=201)
def create_ride(payload: RideRequest) -> RideResponse:
    multipliers = {"standard": 1, "comfort": 1.35, "xl": 1.65}
    fare = round((8.5 + len(payload.pickup + payload.destination) * 0.18) * multipliers[payload.ride_type], 2)
    eta = {"standard": 4, "comfort": 6, "xl": 8}[payload.ride_type]
    try:
        with connection() as db, db.cursor() as cursor:
            cursor.execute(
                "INSERT INTO rides (pickup, destination, ride_type, estimated_fare, eta_minutes) VALUES (%s, %s, %s, %s, %s)",
                (payload.pickup, payload.destination, payload.ride_type, fare, eta),
            )
            ride_id = cursor.lastrowid
            cursor.execute("SELECT * FROM rides WHERE id = %s", (ride_id,))
            return cursor.fetchone()
    except pymysql.MySQLError as error:
        raise HTTPException(status_code=503, detail="Could not create ride") from error


def create_app() -> FastAPI:
    application = FastAPI(title=settings.app_name)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(health_router)
    application.include_router(ride_router)
    ensure_schema()
    return application


app = create_app()
