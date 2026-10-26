import os
import sys
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv

# Ensure backend root and geo_seo_claude/scripts are on Python sys.path
backend_dir = Path(__file__).resolve().parent
scripts_dir = backend_dir / "geo_seo_claude" / "scripts"
for p in [str(backend_dir), str(scripts_dir)]:
    if p not in sys.path:
        sys.path.insert(0, p)

# Load .env file explicitly
env_path = backend_dir / ".env"
load_dotenv(dotenv_path=env_path)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import jwt

from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from routers import audit, leads, payments, report
from services.auth import get_user_metadata, CLERK_JWKS_URL, CLERK_SECRET_KEY

# Limiter setup
def clerk_user_id_key(request: Request) -> str:
    user_id = getattr(request.state, "user_id", None)
    if user_id:
        return f"user:{user_id}"
    return f"ip:{get_remote_address(request)}"

limiter = Limiter(key_func=clerk_user_id_key)

app = FastAPI(
    title="GravityRank API",
    description="Backend API services for GravityRank",
    version="1.0.0",
)

app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def custom_rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests. Please try again later."}
    )



# Initialize persistent PyJWKClient with caching outside the request loop
jwk_client = None
if CLERK_JWKS_URL:
    jwk_client = jwt.PyJWKClient(
        CLERK_JWKS_URL,
        headers={"Authorization": f"Bearer {CLERK_SECRET_KEY}"} if CLERK_SECRET_KEY else None,
        cache_keys=True,
        lifespan=3600
    )

# Auth middleware
@app.middleware("http")
async def clerk_auth_middleware(request: Request, call_next):
    request.state.user_id = None
    request.state.plan = "free"
    request.state.audit_count = 0
    request.state.billing_reset_date = ""
    
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        if jwk_client:
            try:
                # Decode and verify Clerk JWT using cached JWKS signing key
                signing_key = jwk_client.get_signing_key_from_jwt(token)
                payload = jwt.decode(
                    token,
                    signing_key.key,
                    algorithms=["RS256"],
                    options={"verify_signature": True, "verify_exp": True}
                )
                user_id = payload.get("sub")
                if user_id:
                    request.state.user_id = user_id
                    
                    # Fetch metadata
                    meta = await get_user_metadata(user_id)
                    request.state.plan = meta.get("plan", "free")
                    request.state.audit_count = meta.get("audit_count", 0)
                    request.state.billing_reset_date = meta.get("billing_reset_date", "")
            except Exception as e:
                # Ignore and treat as guest/unauthenticated (protected routes will enforce)
                pass
            
    response = await call_next(request)
    return response

# Security Headers Middleware
@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response

# Setup CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "https://gravityrank.com",
        "https://gravityrank.pages.dev",
    ],
    allow_origin_regex=r"https://.*\.pages\.dev",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(audit.router)
app.include_router(report.router)
app.include_router(payments.router)
app.include_router(leads.router)


@app.get("/")
def read_root() -> dict[str, str]:
    """Root endpoint returning a welcome message."""
    return {"message": "Welcome to GravityRank API"}


@app.get("/health")
def health_check():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
