---
summary: "Clamperbot on Windows — native or WSL2"
read_when:
  - Installing Clamperbot on Windows
  - Looking for Windows companion app status
title: "Windows"
---

# Windows

Clamperbot runs on Windows in two ways: **native** (PowerShell, Node.js) or **WSL2** (Linux inside Windows). Both are supported.

## Native Windows (recommended for most users)

Run the CLI and Gateway directly on Windows. No WSL required.

### Prerequisites

- **Node.js 22+** — [nodejs.org](https://nodejs.org/) or `winget install OpenJS.NodeJS.LTS`
- **PowerShell** (built-in) or Command Prompt

### Install

```powershell
npm install -g openclaw@latest
# or: pnpm add -g openclaw@latest
```

State and config live under your user profile:

- Config: `%USERPROFILE%\.openclaw\openclaw.json`
- State dir: `%USERPROFILE%\.openclaw` (or set `OPENCLAW_STATE_DIR`)

### Onboarding and Gateway

```powershell
openclaw onboard --install-daemon
```

The wizard configures the gateway and, if you choose **Install Gateway service**, installs a **Windows Task Scheduler** task so the gateway runs in the background (no need to keep a terminal open).

To run the gateway in the foreground instead:

```powershell
openclaw gateway --port 18789 --verbose
```

Then open the Control UI: http://127.0.0.1:18789/

### Gateway service (Task Scheduler)

When you run `openclaw onboard --install-daemon` or `openclaw gateway install` and select Gateway service, Clamperbot creates a scheduled task that starts the gateway at logon. Repair or inspect with:

```powershell
openclaw doctor
openclaw status
```

### Local models (Ollama) on Windows

1. Install [Ollama for Windows](https://ollama.ai).
2. In a terminal: `ollama pull llama3.3` (or another model).
3. Run `openclaw onboard` and choose **Ollama** as the model provider — no API key needed.

See [Ollama](/providers/ollama) for details.

---

## WSL2 (alternative)

If you prefer a full Linux environment (e.g. for skills or tooling that assume Linux), use WSL2. The CLI + Gateway run inside Linux; Windows is the host.

- **Install:** [Getting Started](/start/getting-started) (use inside WSL)
- **Gateway service:** `openclaw onboard --install-daemon` uses systemd inside WSL (enable systemd in `/etc/wsl.conf` first).

### Expose WSL services over LAN (portproxy)

WSL has its own virtual network. To let another machine reach a service running **inside WSL** (e.g. the Gateway), forward a Windows port to the WSL IP.

Example (PowerShell **as Administrator**):

```powershell
$Distro = "Ubuntu-24.04"
$ListenPort = 18789
$TargetPort = 18789

$WslIp = (wsl -d $Distro -- hostname -I).Trim().Split(" ")[0]
if (-not $WslIp) { throw "WSL IP not found." }

netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$ListenPort `
  connectaddress=$WslIp connectport=$TargetPort
```

Allow the port through Windows Firewall (one-time):

```powershell
New-NetFirewallRule -DisplayName "Clamperbot Gateway $ListenPort" -Direction Inbound `
  -Protocol TCP -LocalPort $ListenPort -Action Allow
```

Refresh the portproxy after WSL restarts (WSL IP can change):

```powershell
netsh interface portproxy delete v4tov4 listenport=$ListenPort listenaddress=0.0.0.0 | Out-Null
netsh interface portproxy add v4tov4 listenport=$ListenPort listenaddress=0.0.0.0 `
  connectaddress=$WslIp connectport=$TargetPort | Out-Null
```

Then other devices can reach the gateway at `http://<windows-host-ip>:18789` (use gateway auth token).

---

## Windows companion app

A native Windows companion app (like the macOS menu bar app) is not available yet. Use the Control UI in the browser or the CLI. Contributions welcome.
