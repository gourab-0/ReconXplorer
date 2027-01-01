from slowapi import Limiter
from slowapi.util import get_remote_address


# This in-memory limiter is suitable for the documented single-instance Compose
# deployment. Multi-instance deployments must use shared rate-limit storage or
# enforce equivalent limits at the edge.
limiter = Limiter(key_func=get_remote_address)
