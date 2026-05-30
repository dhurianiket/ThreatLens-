from typing import List
from dataclasses import dataclass
import uuid

@dataclass
class Finding:
    id: str
    title: str
    category: str
    severity: str
    rationale: str
    remediation: str

def generate_findings(devices: List[dict], services: List[dict]) -> List[Finding]:
    findings = []
    high_risk = {22: ("SSH on unknown device", "Restrict SSH to approved hosts"), 445: ("SMB exposed", "Disable SMBv1"), 3389: ("RDP exposed", "Restrict RDP, enable NLA")}
    for svc in services:
        if svc['port'] in high_risk:
            device = next((d for d in devices if d['id'] == svc['device_id']), None)
            if device:
                title, remediation = high_risk[svc['port']]
                findings.append(Finding(id=f"find_{uuid.uuid4().hex[:8]}", title=title, category="exposure", severity="high" if device['trust_state'] == "unknown" else "medium", rationale=f"Port {svc['port']} on {device['trust_state']} device", remediation=remediation))
    return findings
