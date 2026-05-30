import json, sys, requests, os

OLLAMA_ENDPOINT = os.environ.get("OLLAMA_ENDPOINT", "http://localhost:11434")
MODEL_NAME = os.environ.get("OLLAMA_MODEL", "llama3.2")

SYSTEM_PROMPT = "You are a defensive security analyst for ThreatLens. Classify devices, explain findings from operational risk perspective, propose hardening. NEVER provide exploit instructions. Every conclusion MUST reference observed evidence. OUTPUT JSON only: {explanation, severity, remediation, confidence}"

def explain_finding(finding_id):
    prompt = f"Explain this defensive finding: {finding_id}. Propose remediation."
    try:
        response = requests.post(f"{OLLAMA_ENDPOINT}/api/generate", json={"model": MODEL_NAME, "prompt": prompt, "system": SYSTEM_PROMPT, "stream": False}, timeout=60)
        if response.status_code == 200:
            return {"explanation": response.json().get("response", "AI unavailable"), "severity": "medium", "defensive_only": True}
        return {"error": f"Ollama error: {response.status_code}"}
    except Exception as e:
        return {"explanation": f"AI unavailable: {e}", "severity": "medium"}

if __name__ == "__main__":
    finding_id = sys.argv[1] if len(sys.argv) > 1 else "find_001"
    result = explain_finding(finding_id)
    result["finding_id"] = finding_id
    print(json.dumps(result, indent=2))
