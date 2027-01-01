def normalize_ip_reputation(raw: dict):
    if not raw:
        return {}
        
    ipqs = raw.get("ipqualityscore", {})
    iphub = raw.get("iphub", {})
    ip_api = raw.get("ip_api", {})
    ipinfo = raw.get("ipinfo", {})
    
    # Handle error responses in raw data
    if "error" in ipqs or ipqs.get("success") is False:
        ipqs = {}
    if "error" in iphub:
        iphub = {}
    if "error" in ip_api:
        ip_api = {}
    if "error" in ipinfo:
        ipinfo = {}

    ipinfo_org = ipinfo.get("org") or ""
    ipinfo_asn = ipinfo_org.split(" ", 1)[0] if ipinfo_org.startswith("AS") else None

    return {
        "vpn": ipqs.get("vpn"),
        "proxy": ipqs.get("proxy") if ipqs.get("proxy") is not None else ip_api.get("proxy"),
        "tor": ipqs.get("tor"),
        "fraud_score": ipqs.get("fraud_score"),
        "hosting": (iphub.get("block") == 1) if "block" in iphub else ip_api.get("hosting"),
        "asn": iphub.get("asn") or ip_api.get("as") or ipinfo_asn,
        "isp": iphub.get("isp") or ip_api.get("isp") or ipinfo_org or None,
    }
