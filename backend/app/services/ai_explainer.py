import os
import requests
import json
from google import genai
from app.config import settings

# Streamlined prioritized list for faster demo execution
OPENROUTER_FREE_CHAIN = [
    "openrouter/free",
    "google/gemma-4-31b-it:free",
    "google/gemma-4-26b-a4b-it:free",
]

GEMINI_FALLBACK_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
]

def _load_prompt():
    prompt_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "prompts", "ai_prompt.txt")
    if os.path.exists(prompt_path):
        with open(prompt_path, "r", encoding="utf-8") as f:
            return f.read()
    return "You are a cybersecurity analyst. Analyze the following scan data in plain English:"

def _generate_with_gemini(prompt: str, model_id: str | None = None) -> str:
    """Uses Google's Native Gemini API for large context data."""
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY not configured")
    
    # Using the new google-genai SDK
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    chosen_model = (model_id or settings.GEMINI_MODEL or "").strip() or "gemini-2.5-flash"
    response = client.models.generate_content(
        model=chosen_model,
        contents=prompt
    )
    return response.text

def _generate_with_openrouter(prompt: str, model_id: str) -> str:
    """Calls a specific model on OpenRouter."""
    if not settings.OPENROUTER_API_KEY:
        raise ValueError("OPENROUTER_API_KEY not configured")
        
    response = requests.post(
        url="https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://reconxplorer.io",
            "X-Title": "ReconXplorer",
        },
        data=json.dumps({
            "model": model_id,
            "messages": [
                {"role": "user", "content": prompt}
            ],
        }),
        timeout=45
    )
    
    if response.status_code == 429:
        raise Exception(f"Rate limited (429)")
    
    if response.status_code != 200:
        raise Exception(f"API Error {response.status_code}: {response.text}")
        
    data = response.json()
    return data['choices'][0]['message']['content']

def _generate_with_ollama(prompt: str, model_id: str) -> str:
    """Uses local Ollama models as fallback."""
    try:
        url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/generate"
        response = requests.post(
            url=url,
            json={
                "model": model_id,
                "prompt": prompt,
                "stream": False
            },
            timeout=150 # Local models might be slow
        )
        
        if response.status_code != 200:
            raise Exception(f"Ollama Error {response.status_code}: {response.text}")
            
        data = response.json()
        return data.get('response', f"Ollama ({model_id}) returned empty response.")
    except requests.exceptions.ConnectionError:
        raise Exception("Ollama connection failed. Ensure OLLAMA_HOST=0.0.0.0 is set on the host.")
    except Exception as e:
        raise Exception(f"Ollama ({model_id}) failed: {str(e)}")

def generate_ai_summary(scan_json: str) -> str:
    base_prompt = _load_prompt()
    full_prompt = f"{base_prompt}\n\nTarget Scan Data (JSON):\n{scan_json}\n\nWrite a plain English report."

    # Logic:
    # 1. Try Gemini FIRST (Most reliable and user has a key)
    if settings.GEMINI_API_KEY:
        gemini_models = []
        configured_gemini = (settings.GEMINI_MODEL or "").strip()
        if configured_gemini:
            gemini_models.append(configured_gemini)
        for m in GEMINI_FALLBACK_MODELS:
            if m not in gemini_models:
                gemini_models.append(m)

        for model_id in gemini_models:
            try:
                print(f"[AI_EXPLAINER] Attempting primary generation with Gemini ({model_id})...")
                return _generate_with_gemini(full_prompt, model_id)
            except Exception as e:
                print(f"[AI_EXPLAINER] Gemini ({model_id}) failed: {e}. Trying next...")

    # 2. Try configured OpenRouter model and free fallback chain
    if settings.OPENROUTER_API_KEY:
        openrouter_models = []
        configured_or = (settings.OPENROUTER_MODEL or "").strip()
        if configured_or:
            openrouter_models.append(configured_or)
        for m in OPENROUTER_FREE_CHAIN:
            if m not in openrouter_models:
                openrouter_models.append(m)

        for model_id in openrouter_models:
            try:
                print(f"[AI_EXPLAINER] Attempting OpenRouter with {model_id}...")
                return _generate_with_openrouter(full_prompt, model_id)
            except Exception as e:
                print(f"[AI_EXPLAINER] OpenRouter ({model_id}) failed: {e}. Trying next...")

    # 3. Final Fallback: Local Ollama (With increased timeout for CPU inference)
    OLLAMA_FALLBACK_MODELS = ["phi3:mini", "llama3:8b"]
    for model_id in OLLAMA_FALLBACK_MODELS:
        try:
            print(f"[AI_EXPLAINER] All APIs failed. Attempting local Ollama ({model_id})...")
            return _generate_with_ollama(full_prompt, model_id)
        except Exception as e:
            print(f"[AI_EXPLAINER] Local Ollama ({model_id}) failed: {str(e)}")
            continue
            
    return f"AI Analysis failed. Data is stored technically below."
