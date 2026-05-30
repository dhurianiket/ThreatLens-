# ThreatLens 🛡️

**Desktop-first, local-first AI security copilot for authorized networks**

> Wireshark + Nmap + AI + beautiful UX

ThreatLens is a **defensive security application** that discovers, explains, prioritizes, and reports risks across authorized networks. It turns local discovery, protocol visibility, and network topology into prioritized findings and polished reports **without sending sensitive telemetry to the cloud**.

![Platform](https://img.shields.io/badge/Platform-Electron%2BReact-blue)
![Security](https://img.shields.io/badge/Security-Defensive%20Only-green)
![Python](https://img.shields.io/badge/Python-3.11%2B-blue)
![License](https://img.shields.io/badge/License-MIT-orange)

---

## 🎯 Features

### Core Capabilities

- **🔍 Network Discovery** - Real Nmap scanning with port/service enumeration
- **🗺️ NetworkPose Topology** - Interactive network graph (like DensePose for networks)
  - Layered architecture: Core → Server → Endpoint → IoT
  - Trust zone coloring (Emerald/Amber/Red)
  - Hover/click interactions for device details
- **👤 Human Activity Detection** - Behavioral heuristics for active user sessions
  - Remote login detection (SSH/RDP)
  - After-hours access alerts
  - IoT vs human traffic separation
- **🤖 Local AI Analysis** - Ollama-powered security explanations
  - Defensive remediation advice
  - Evidence-grounded findings
  - Privacy-first (all data local)
- **📊 Security Findings** - Automated risk assessment
  - Severity scoring (High/Medium/Low)
  - High-risk port detection (SSH, SMB, RDP)
  - Actionable remediation steps
- **💾 SQLite Persistence** - All data stays on your machine
- **📄 Report Export** - PDF/CSV export for compliance/auditing

### Security & Privacy

- ✅ **Defensive Only** - No exploits, no credential testing, no packet injection
- ✅ **Local-First** - Everything runs on your machine, no cloud telemetry
- ✅ **Electron Security** - `contextIsolation=true`, sandbox enabled
- ✅ **Authorized Use Only** - Explicit scope confirmation required

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v16+ ([Download](https://nodejs.org/))
- **Python** 3.11+ ([Download](https://www.python.org/downloads/))
- **Ollama** ([Install](https://ollama.com/download))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/threatlens
cd threatlens

# 2. Install Node dependencies
npm install

# 3. Install Python dependencies
pip install python-nmap psutil requests networkx

# 4. Install Ollama and pull model
# Linux:
curl -fsSL https://ollama.com/install.sh | sh
# macOS:
brew install ollama
# Windows: Download from https://ollama.com/download/

ollama pull llama3.2

# 5. Start Ollama (in background)
ollama serve
```

### Running the App

```bash
# In a NEW terminal (keep Ollama running)
npm run electron:dev
```

This launches a **desktop window** (not browser). The app will:
- Auto-detect your local network
- Provide a "Scan Network" button
- Show topology graph, assets, findings

---

## 📖 Usage Guide

### 1. Network Scan

1. Click **"Scan Network"** button
2. Enter subnet (e.g., `192.168.1.0/24`) or leave blank for auto-detect
3. Wait 30-60 seconds for scan to complete
4. Devices/services appear in the Assets list

### 2. Topology View (NetworkPose)

1. Click **"Topology View"** tab in Dashboard
2. See layered network graph:
   ```
   [Router] Layer 1 (Core)
      |
   [Web Server] Layer 2 (Servers)
      |
   [Workstation] Layer 3 (Endpoints)
      |
   [IoT Camera] Layer 4 (Devices)
   ```
3. **Hover** over nodes → trust zone, subnet, vendor info
4. **Click** nodes → full device details panel
5. Colors: **Emerald** (trusted) | **Amber** (untrusted) | **Red** (quarantine)

### 3. Human Activity Detection

- Assets page shows `human_active` status
- After-hours alerts flagged with ⚠️
- SSH/RDP interactive sessions detected
- IoT/automation separated from human traffic

### 4. AI Explain

1. Go to **Findings** page
2. Click **"AI Explain"** on any finding
3. Ollama returns defensive remediation advice (10-30 seconds)
4. All explanations reference observed evidence (ports, banners, etc.)

### 5. Export Reports

1. Click **"Export Report"** button
2. Choose format: PDF or CSV
3. Report includes: devices, services, findings, topology summary

---

## 🏗️ Architecture

```
threatlens/
├── apps/
│   └── desktop-electron/       # Electron desktop shell
│       ├── main.js             # Secure IPC handlers
│       └── preload.js          # contextBridge API
├── src/                        # React + Vite frontend
│   ├── components/
│   │   └── NetworkTopology.tsx # NetworkPose visualizer
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Assets.tsx
│   │   └── Findings.tsx
│   └── App.tsx
├── services/
│   ├── scanner-python/         # Nmap network discovery
│   │   ├── main.py
│   │   └── findings.py
│   ├── ai-orchestrator/        # Ollama local inference
│   │   └── main.py
│   ├── network-topology/       # NetworkPose mapper
│   │   ├── mapper.py
│   │   └── graph-algorithms.py
│   ├── human-activity/         # Behavioral heuristics
│   │   └── detector.py
│   └── database/               # SQLite persistence
│       ├── db.py
│       └── db.js
├── data/
│   ├── schemas/
│   │   └── schema.sql          # Database schema
│   └── threatlens.db           # SQLite database (created on first run)
└── packages/
    └── report-templates/       # PDF/CSV templates
```

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Electron (latest) |
| Frontend | React + Vite |
| Backend Services | Python 3.11+ |
| AI Inference | Ollama (local) |
| Database | SQLite |
| Network Scanning | Nmap + python-nmap |
| Graph Algorithms | NetworkX |
| Styling | Tailwind CSS |
| Charts | recharts |

---

## 🔒 Security Model

### Defensive Scope

ThreatLens is **NOT** a hacking tool. It is for authorized environments only:

- ✅ Home labs
- ✅ Owned networks
- ✅ Internal IT
- ✅ Student labs
- ✅ MSP workflows
- ✅ Security education

**Explicitly Excluded** (never build):

- ❌ Unauthorized access workflows
- ❌ Credential capture
- ❌ Disruption features
- ❌ Packet injection
- ❌ Payload delivery
- ❌ Exploit automation

### Electron Security

- `contextIsolation: true` - Renderer separated from Node
- `nodeIntegration: false` - No `require()` in renderer
- `sandbox: true` - Process sandboxing
- IPC handlers validated - Input sanitization on all calls

### AI Guardrails

- System prompt refuses offensive requests
- Explanations reference observed evidence only
- No exploit guidance, only remediation
- Local inference (no cloud API calls)

---

## 🧪 Testing

### Manual Testing Checklist

```bash
# 1. Scanner works
python services/scanner-python/main.py 192.168.1.0/24

# Should output JSON with devices/services

# 2. Ollama running
curl http://localhost:11434/api/version

# Should return {"version": "0.1.0"}

# 3. Electron app launches
npm run electron:dev

# Should open desktop window

# 4. Scan triggers
# Click "Scan Network" → devices appear

# 5. Topology view renders
# Click "Topology View" tab → graph appears

# 6. AI Explain works
# Click "AI Explain" → explanation returns

# 7. Database persists
# Close app, reopen → devices still there
```

### Automated Testing (Future)

```bash
# TODO: Add pytest unit tests
pip install pytest
pytest tests/

# TODO: Add Cypress E2E tests
npm install -D cypress
npx cypress open
```

---

## 🛠️ Development

### Setup Development Environment

```bash
# Install dev dependencies
npm install --save-dev electron electron-builder concurrently wait-on

# Install Python dev tools
pip install pytest black flake8
```

### Running in Development Mode

```bash
# Terminal 1: Ollama
ollama serve

# Terminal 2: Electron app
npm run electron:dev

# Terminal 3: (Optional) Vite hot reload for web testing
npm run dev
```

### Building for Production

```bash
# Build Electron app
npm run electron:build

# Output: dist-electron/
```

### Adding New Features

1. **New IPC handler**: Add to `apps/desktop-electron/main.js`
2. **New TypeScript type**: Add to `src/types.ts`
3. **New React component**: Add to `src/components/`
4. **New Python service**: Add to `services/` and update `main.js` IPC

---

## 📊 Screenshots

### Dashboard (Overview)
Shows scan metrics, device counts, threat scores

### NetworkPose Topology
Interactive layered graph with trust zone coloring

### Findings Page
Severity-coded findings with AI Explain panel

---

## 🤝 Contributing

### Guidelines

1. **Defensive Scope Only** - No exploits, no offensive tools
2. **Privacy-First** - All data stays local by default
3. **Evidence-Grounded** - AI explanations reference observed data
4. **Security model** - Never disable `contextIsolation`

### Pull Request Process

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Code Style

- Python: Follow PEP 8, use `black` formatter
- TypeScript: Use ESLint, follow TypeScript best practices
- React: Functional components with hooks
- Comments: Document complex logic, especially security constraints

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

---

## ⚠️ disclaimer

**Authorized Use Only**

ThreatLens is a defensive security tool for authorized network visibility and risk assessment. You are responsible for ensuring you have proper authorization before scanning any network.

- Do not scan networks you do not own or have explicit permission to test
- This tool is not intended for offensive security operations
- The developers are not responsible for misuse of this software

---

## 🙏 Acknowledgments

- **Nmap** - Network discovery engine
- **Ollama** - Local AI inference
- **Electron** - Desktop framework
- **React + Vite** - Frontend stack
- **networkx** - Graph algorithms

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/threatlens/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/threatlens/discussions)
- **Documentation**: [Wiki](https://github.com/yourusername/threatlens/wiki)

---

## 🚧 Roadmap

### Phase 1 (Complete) ✅
- Nmap network discovery
- Secure Electron architecture
- SQLite persistence
- Local AI analysis
- Security findings engine
- NetworkPose topology
- Human activity detection

### Phase 2 (Planned)
- Continuous monitoring mode
- Baseline anomaly detection
- Scheduled rescans
- Real-time topology updates
- Feedback loops for accuracy

### Phase 3 (Future)
- MSP white-labeling
- Multi-tenant support
- Client-specific dashboards
- Team collaboration
- API for integrations

---

Made with ❤️ for defensive security professionals

---

**Star ⭐ if you find this useful!**
