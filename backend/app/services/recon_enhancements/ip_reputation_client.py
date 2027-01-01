import requests
from app.config import settings
from app.services.passive_recon.ipinfo_client import fetch_ipinfo

def fetch_ip_reputation(ip: str):
    results = {}

    # IPQualityScore
    try:
        if settings.IPQUALITYSCORE_API_KEY:
            ipqs_url = f"https://ipqualityscore.com/api/json/ip/{settings.IPQUALITYSCORE_API_KEY}/{ip}"
            ipqs_resp = requests.get(ipqs_url, timeout=10)
            if ipqs_resp.status_code == 200:
                ipqs_json = ipqs_resp.json()
                if ipqs_json.get("success") is False:
                    results["ipqualityscore"] = {"error": ipqs_json.get("message") or "Query unsuccessful"}
                else:
                    results["ipqualityscore"] = ipqs_json
            else:
                 results["ipqualityscore"] = {"error": f"Status {ipqs_resp.status_code}"}
        else:
            results["ipqualityscore"] = {"error": "No API Key"}
    except Exception as e:
        results["ipqualityscore"] = {"error": str(e)}

    # IPHub
    try:
        if settings.IPHUB_API_KEY:
            iphub_resp = requests.get(
                f"https://v2.api.iphub.info/ip/{ip}",
                headers={"X-Key": settings.IPHUB_API_KEY},
                timeout=10
            )
            if iphub_resp.status_code == 200:
                results["iphub"] = iphub_resp.json()
            else:
                results["iphub"] = {"error": f"Status {iphub_resp.status_code}"}
        else:
             results["iphub"] = {"error": "No API Key"}
    except Exception as e:
        results["iphub"] = {"error": str(e)}

    # Free keyless fallback (ip-api.com) + IPInfo when primary IP reputation keys fail or are missing
    if "error" in results.get("ipqualityscore", {}) or "error" in results.get("iphub", {}):
        try:
            ip_api_resp = requests.get(
                f"http://ip-api.com/json/{ip}",
                params={"fields": "status,message,isp,org,as,proxy,hosting"},
                timeout=10,
            )
            if ip_api_resp.status_code == 200:
                ip_api_data = ip_api_resp.json()
                if ip_api_data.get("status") == "success":
                    results["ip_api"] = ip_api_data
        except Exception as e:
            results["ip_api"] = {"error": str(e)}

        if settings.IPINFO_API_KEY:
            ipinfo_data = fetch_ipinfo(ip)
            if "error" not in ipinfo_data:
                results["ipinfo"] = ipinfo_data

    return {
        "provider": "ip_reputation",
        "raw": results
    }
