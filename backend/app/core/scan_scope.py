import ipaddress
import socket
from urllib.parse import urlsplit

from app.config import settings


def _target_host(value: str) -> str | None:
    candidate = value.strip()
    if not candidate:
        return None

    try:
        parsed = urlsplit(candidate if "://" in candidate else f"//{candidate}")
    except ValueError:
        return None
    host = parsed.hostname
    if not host:
        return None

    try:
        return host.encode("idna").decode("ascii").rstrip(".").lower()
    except UnicodeError:
        return None


def _is_public_ip(value: str) -> bool:
    try:
        address = ipaddress.ip_address(value)
    except ValueError:
        return False
    return address.is_global


def is_scan_target_allowed(value: str) -> bool:
    """Allow development scans; production scans must match the configured scope.

    Domain suffix matching uses label boundaries. Production hostnames are also
    resolved and rejected if any answer is non-public to reduce SSRF and DNS
    rebinding exposure. This is a guardrail, not a substitute for an isolated
    scanner network or per-customer domain verification.
    """
    if settings.ENVIRONMENT.lower() != "production":
        return True

    host = _target_host(value)
    allowed_entries = [
        entry.strip().lower().rstrip(".")
        for entry in settings.SCAN_ALLOWED_TARGETS.split(",")
        if entry.strip()
    ]
    if not host or not allowed_entries:
        return False

    try:
        target_ip = ipaddress.ip_address(host)
    except ValueError:
        target_ip = None

    matched = False
    for entry in allowed_entries:
        try:
            network = ipaddress.ip_network(entry, strict=False)
        except ValueError:
            if target_ip is None and (host == entry or host.endswith(f".{entry}")):
                matched = True
                break
        else:
            if target_ip is not None and target_ip in network:
                matched = True
                break

    if not matched:
        return False

    if target_ip is not None:
        return target_ip.is_global

    try:
        answers = socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)
    except OSError:
        return False

    resolved_ips = {answer[4][0] for answer in answers}
    return bool(resolved_ips) and all(_is_public_ip(address) for address in resolved_ips)
