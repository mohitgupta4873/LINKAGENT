from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import auth, jd, linkedin


def create_app() -> FastAPI:
    app = FastAPI(title="LinkAgent API", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router, prefix="/auth", tags=["auth"])
    app.include_router(jd.router, prefix="/jd", tags=["jd"])
    app.include_router(linkedin.router, prefix="/linkedin", tags=["linkedin"])

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()


