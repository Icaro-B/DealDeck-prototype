from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import router
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Debug: Print environment variables (remove in production)
print(f"SUPABASE_URL: {'✅ Set' if os.getenv('SUPABASE_URL') else '❌ Missing'}")
print(f"SUPABASE_SERVICE_ROLE_KEY: {'✅ Set' if os.getenv('SUPABASE_SERVICE_ROLE_KEY') else '❌ Missing'}")


def create_app() -> FastAPI:
    app = FastAPI(title="DealDash API", version="1.0.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "https://*.replit.dev"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(router, prefix="/api")
    
    @app.get("/")
    async def root():
        return {"message": "DealDash FastAPI Backend", "version": "1.0.0"}

    @app.get("/health")
    async def health():
        return {"status": "healthy"}
    
    return app


app = create_app()


