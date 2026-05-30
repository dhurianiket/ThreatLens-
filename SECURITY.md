# ThreatLens Security Policy & Guardrails

ThreatLens is a defensive security application designed for use in **authorized environments only** (e.g., home labs, owned networks, internal IT, student labs). It is explicitly **NOT** a hacking tool, exploit framework, or payload delivery system.

## Defensive Scope & Exclusions

ThreatLens explicitly **excludes** the following capabilities by design:
*   Unauthorized access workflows or brute-forcing.
*   Credential capture, logging, or exfiltration.
*   Disruption features (e.g., DoS, packet flooding).
*   Packet injection workflows.
*   Payload delivery or generation.
*   Exploit automation or execution.

Any feature request, PR, or module attempting to introduce offensive capabilities will be rejected.

## AI Prompt Guardrails

ThreatLens utilizes AI (local Ollama inference) to assist operators. The prompt design is strictly guided by the following constraints:
*   **Zero Exploitation Guidance:** AI will never provide instructions for bypass, intrusion, persistence, or disruption.
*   **Evidence-Grounded Output:** Every conclusion or explanation must reference observed technical evidence (ports, banners, packet traits).
*   **Refusal & Redirection:** If a user prompts the AI for offensive guidance, the system will refuse the request and redirect to diagnostic, inventory, monitoring, or remediation alternatives.
*   **Defensive Framing:** All findings are framed as "evidence", "impact", "severity", and "remediation" - never as "attack paths" or "playbooks".

## Electron Desktop Architecture Security

To ensure safety and system integrity, the desktop shell (Electron) strictly enforces:
1.  `contextIsolation: true` is permanently enabled.
2.  `nodeIntegration: false` is permanently disabled in all renderer processes.
3.  The renderer interface MUST NOT have direct access to Node.js APIs or the shell.
4.  The Preload script exposes only narrow, schema-validated methods via `contextBridge`.
5.  No raw `ipcRenderer.send` methods are exposed. Every IPC call corresponds to a specific, validated handler in the main process.

## User Authorization

During onboarding and prior to any scanning execution, users MUST affirm their targets are owned or explicitly authorized. Scan scopes are made visible and must be reviewed before network interaction occurs.
