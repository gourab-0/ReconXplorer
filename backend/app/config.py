import os
from pydantic_settings import BaseSettings
from pydantic import ConfigDict, model_validator

# Inject local ruby bin to system PATH for tool discovery
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_RUBY_PATH = os.path.join(_BASE_DIR, "ruby", "bin")
if os.path.exists(_RUBY_PATH):
    os.environ["PATH"] = _RUBY_PATH + os.pathsep + os.environ.get("PATH", "")

class Settings(BaseSettings):
    ENVIRONMENT: str = "development" # development, production
    
    # Supabase Auth. The backend verifies bearer tokens with Supabase Auth and
    # keeps app-specific roles/limits in the local users table.
    SUPABASE_URL: str = ""
    SUPABASE_PUBLISHABLE_KEY: str = ""
    ADMIN_EMAIL: str = ""
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001"
    
    @property
    def SECURE_COOKIES(self) -> bool:
        # Automatically returns True if in production, False otherwise
        return self.ENVIRONMENT.lower() == "production"

    # DATABASE
    DATABASE_URL: str

    # RECON KEYS
    SHODAN_API_KEY: str = ""
    SECURITYTRAILS_API_KEY: str = ""
    APININJAS_API_KEY: str = ""
    IPINFO_API_KEY: str = ""
    IPHUB_API_KEY: str = ""

    # THREAT INTEL KEYS
    VIRUSTOTAL_API_KEY: str = ""
    ABUSEIPDB_API_KEY: str = ""
    IPQUALITYSCORE_API_KEY: str = ""
    GOOGLE_SAFE_BROWSING_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_MODEL: str = "openrouter/free"
    OLLAMA_BASE_URL: str = "http://host.docker.internal:11434"

    # MAIL SETTINGS
    MAIL_USERNAME: str = "your-email@gmail.com"
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str = "noreply@reconxplorer.io"
    MAIL_PORT: int = 587
    MAIL_SERVER: str = "smtp.gmail.com"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False
    MAIL_VALIDATE_CERTS: bool = True

    # A production instance only scans explicitly approved public domains/IPs.
    # Comma-separated entries may be exact IPs, CIDRs, or domain suffixes.
    SCAN_ALLOWED_TARGETS: str = ""
    MAX_CONCURRENT_SCANS_PER_USER: int = 2

    @property
    def API_NINJAS_WHOIS_KEY(self):
        return self.APININJAS_API_KEY

    model_config = ConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.ENVIRONMENT.lower() == "production":
            if not self.SUPABASE_URL.startswith("https://"):
                raise ValueError("SUPABASE_URL must be a valid HTTPS project URL in production")
            if not self.SUPABASE_PUBLISHABLE_KEY.strip():
                raise ValueError("SUPABASE_PUBLISHABLE_KEY is required in production")
            if not self.ADMIN_EMAIL.strip() or "example.com" in self.ADMIN_EMAIL.lower():
                raise ValueError("ADMIN_EMAIL must be configured in production")
            if not self.DATABASE_URL or any(
                placeholder in self.DATABASE_URL.lower()
                for placeholder in ("@host", "user:password", "/database")
            ):
                raise ValueError("DATABASE_URL must point to the production PostgreSQL database")
            if not self.SCAN_ALLOWED_TARGETS.strip():
                raise ValueError("SCAN_ALLOWED_TARGETS must list explicitly approved production assets")
            if not self.MAIL_USERNAME.strip() or not self.MAIL_PASSWORD.strip() or not self.MAIL_FROM.strip():
                raise ValueError("Production SMTP username, password, and sender are required")
            if not self.MAIL_VALIDATE_CERTS:
                raise ValueError("MAIL_VALIDATE_CERTS must remain enabled in production")
            origins = [origin.strip().lower() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
            if not origins or any(
                not origin.startswith("https://")
                or "localhost" in origin
                or "127.0.0.1" in origin
                for origin in origins
            ):
                raise ValueError("Production CORS_ORIGINS must list public HTTPS origins only")
        return self

settings = Settings()
