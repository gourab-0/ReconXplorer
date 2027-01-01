import socket
from inspect import unwrap
import unittest
from types import SimpleNamespace
from unittest.mock import patch
from uuid import uuid4

from fastapi import BackgroundTasks, HTTPException
from starlette.requests import Request

from app.api.routes.admin import get_admin_user
from app.api.routes.scans import create_scan
from app.api.schemas.scan import ScanCreate
from app.config import settings
from app.core.scan_scope import is_scan_target_allowed
from app.dependencies import get_current_user
from app.main import app
from app.models.target import Target
from app.models.user import User
from app.services.scan_executor import require_tool_available
from app.services.tools.base import BaseTool


class FakeQuery:
    def __init__(self, db, model):
        self.db = db
        self.model = model

    def join(self, *_args):
        return self

    def filter(self, *_args):
        return self

    def with_for_update(self):
        return self

    def first(self):
        if self.model is Target:
            return self.db.target
        if self.model is User:
            return self.db.user
        return None

    def count(self):
        return self.db.active_scan_count


class FakeDB:
    def __init__(self, target=None, user=None, active_scan_count=0):
        self.target = target
        self.user = user
        self.active_scan_count = active_scan_count

    def query(self, model):
        return FakeQuery(self, model)


def make_request(path, headers=()):
    return Request(
        {
            "type": "http",
            "app": app,
            "method": "POST",
            "path": path,
            "raw_path": path.encode(),
            "query_string": b"",
            "headers": [(name.lower().encode(), value.encode()) for name, value in headers],
            "server": ("testserver", 443),
            "client": ("testclient", 12345),
            "scheme": "https",
        }
    )


class LaunchSafetyTests(unittest.TestCase):
    def setUp(self):
        self.old_environment = settings.ENVIRONMENT
        self.old_allowed_targets = settings.SCAN_ALLOWED_TARGETS
        self.old_max_concurrent = settings.MAX_CONCURRENT_SCANS_PER_USER

    def tearDown(self):
        settings.ENVIRONMENT = self.old_environment
        settings.SCAN_ALLOWED_TARGETS = self.old_allowed_targets
        settings.MAX_CONCURRENT_SCANS_PER_USER = self.old_max_concurrent

    def test_scan_creation_rejects_missing_bearer_even_with_auth_cookie(self):
        request = make_request(
            f"/scans/targets/{uuid4()}",
            headers=(
                ("Origin", "https://attacker.example"),
                ("Cookie", "sb-access-token=untrusted-cookie"),
            ),
        )

        with self.assertRaises(HTTPException) as raised:
            get_current_user(request, FakeDB())

        self.assertEqual(raised.exception.status_code, 401)

    def test_non_admin_gets_403_from_admin_route(self):
        user_id = uuid4()
        db = FakeDB(user=SimpleNamespace(id=user_id, is_admin=False))
        with self.assertRaises(HTTPException) as raised:
            get_admin_user({"sub": str(user_id)}, db)

        self.assertEqual(raised.exception.status_code, 403)

    def test_scan_creation_rejects_over_concurrency_limit(self):
        user_id = uuid4()
        target_id = uuid4()
        db = FakeDB(
            target=SimpleNamespace(id=target_id, is_active=True, value="example.test"),
            user=SimpleNamespace(
                id=user_id,
                email="user@example.test",
                api_limit_used=0,
                api_limit_daily=50,
            ),
            active_scan_count=1,
        )
        settings.MAX_CONCURRENT_SCANS_PER_USER = 1

        with patch("app.api.routes.scans.is_scan_target_allowed", return_value=True), patch(
            "app.api.routes.scans.log_user_action"
        ):
            with self.assertRaises(HTTPException) as raised:
                unwrap(create_scan)(
                    make_request(f"/scans/targets/{target_id}"),
                    target_id,
                    ScanCreate(tool="nmap", profile="active"),
                    BackgroundTasks(),
                    db,
                    {"sub": str(user_id)},
                )

        self.assertEqual(raised.exception.status_code, 429)

    def test_production_scope_rejects_private_link_local_metadata_and_loopback_ips(self):
        settings.ENVIRONMENT = "production"
        settings.SCAN_ALLOWED_TARGETS = "0.0.0.0/0,::/0"
        blocked = (
            "127.0.0.1",
            "10.2.3.4",
            "172.16.0.1",
            "172.31.255.254",
            "192.168.1.10",
            "169.254.169.254",
            "::1",
            "fe80::1",
        )

        for target in blocked:
            with self.subTest(target=target):
                self.assertFalse(is_scan_target_allowed(target))

    def test_production_scope_rejects_hostname_resolving_to_private_ip(self):
        settings.ENVIRONMENT = "production"
        settings.SCAN_ALLOWED_TARGETS = "example.test"
        private_answer = [
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 0))
        ]

        with patch("app.core.scan_scope.socket.getaddrinfo", return_value=private_answer):
            self.assertFalse(is_scan_target_allowed("example.test"))

    def test_tool_runner_uses_argument_list_and_disables_shell(self):
        completed = SimpleNamespace(stdout="ok", stderr="", returncode=0)
        tool = BaseTool("example.test")

        with patch("app.services.tools.base.subprocess.run", return_value=completed) as run:
            result = tool._run_command(["nmap", "-sV", "example.test"])

        self.assertTrue(result["success"])
        self.assertIsInstance(run.call_args.args[0], list)
        self.assertIs(run.call_args.kwargs["shell"], False)

    def test_unavailable_scan_tool_fails_with_clear_error(self):
        with patch("app.services.scan_executor.is_tool_installed", return_value=False):
            with self.assertRaisesRegex(RuntimeError, "Required scan tool unavailable: whatweb"):
                require_tool_available("whatweb")


if __name__ == "__main__":
    unittest.main()
