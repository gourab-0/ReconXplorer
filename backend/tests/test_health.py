import os
import unittest
from unittest.mock import MagicMock, patch

from fastapi import HTTPException
from starlette.requests import Request

os.environ.setdefault("JWT_SECRET", "unit-test-only-secret")
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg2://test:test@127.0.0.1:5432/reconxplorer_test",
)

from app.main import app, health_check, readiness_check, root


class HealthEndpointTests(unittest.TestCase):
    def test_root_handler_reports_api_operational(self):
        response = root()

        self.assertEqual(response["message"], "ReconXplorer API is operational")
        self.assertEqual(response["health_check"], "/health")

    def test_health_handler_reports_healthy(self):
        request = Request(
            {
                "type": "http",
                "app": app,
                "method": "GET",
                "path": "/health",
                "raw_path": b"/health",
                "query_string": b"",
                "headers": [],
                "server": ("testserver", 80),
                "client": ("testclient", 12345),
                "scheme": "http",
            }
        )
        response = health_check.__wrapped__(request)

        self.assertEqual(response, {"status": "healthy"})

    def test_readiness_handler_checks_database(self):
        connection = MagicMock()
        engine_context = MagicMock()
        engine_context.__enter__.return_value = connection
        with patch("app.main.engine.connect", return_value=engine_context):
            response = readiness_check()

        self.assertEqual(response, {"status": "ready"})
        connection.execute.assert_called_once()

    def test_readiness_handler_fails_when_database_is_unavailable(self):
        with patch("app.main.engine.connect", side_effect=OSError("database unavailable")):
            with self.assertRaises(HTTPException) as raised:
                readiness_check()

        self.assertEqual(raised.exception.status_code, 503)
        self.assertEqual(raised.exception.detail, "Service not ready")


if __name__ == "__main__":
    unittest.main()
