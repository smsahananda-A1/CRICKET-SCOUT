from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import players
from app.api.routes import videos
from app.api.routes import coaches
from app.api.routes import reviews
from app.api.routes import coach_portal


app = FastAPI(
    title="Cricket Talent Scout",
    version="0.1.0",
    description="AI-powered Cricket Talent Recognition Platform"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# API ROUTES
# =========================================================

app.include_router(players.router)
app.include_router(videos.router)
app.include_router(coaches.router)
app.include_router(reviews.router)
app.include_router(coach_portal.router)


# =========================================================
# ROOT
# =========================================================

@app.get("/")
async def root():
    return {
        "status": "success",
        "message": "Cricket Talent Scout API is running"
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
async def health():
    return {
        "status": "healthy"
    }