from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.logs import router as logs_router
from app.api.alerts import router as alerts_router
from app.api.incidents import router as incidents_router
from app.api.pcaps import router as pcaps_router
from app.api.threat_intelligence import router as threat_intelligence_router
from app.api.dashboard import router as dashboard_router
from app.config import settings


app = FastAPI(
    title=settings.app_name,
    description="AI-Powered Log Anomaly Detection & Security Operations Platform",
    version=settings.app_version,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(logs_router)
app.include_router(alerts_router)
app.include_router(incidents_router)
app.include_router(pcaps_router)
app.include_router(threat_intelligence_router)
app.include_router(dashboard_router)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "sentinelai-backend",
        "environment": settings.environment,
        "version": settings.app_version,
    }
