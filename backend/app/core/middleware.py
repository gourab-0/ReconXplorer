from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

import secrets

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 0. Completely ignore OPTIONS requests to let CORSMiddleware handle them
        if request.method == "OPTIONS":
            return await call_next(request)

        # Generate CSP Nonce for this request
        nonce = secrets.token_urlsafe(16)
        request.state.csp_nonce = nonce

        response = await call_next(request)
        
        # Security Headers
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        
        # Enhanced CSP - Broadened connect-src for local dev stability
        # response.headers["Content-Security-Policy"] = (
        #     f"default-src 'self'; "
        #     f"img-src 'self' data: https:; "
        #     f"script-src 'self' 'unsafe-inline' 'nonce-{nonce}'; " 
        #     f"style-src 'self' 'unsafe-inline' 'nonce-{nonce}'; "
        #     f"font-src 'self' data: https://fonts.gstatic.com; "
        #     f"connect-src 'self' https: http: localhost:* 127.0.0.1:*;"
        # )
        
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # Permissions Policy (restrict powerful features)
        response.headers["Permissions-Policy"] = (
            "geolocation=(), "
            "microphone=(), "
            "camera=(), "
            "payment=(), "
            "usb=()"
        )
        
        return response
