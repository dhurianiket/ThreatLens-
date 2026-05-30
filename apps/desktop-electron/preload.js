/**
 * ThreatLens - Secure Preload Script
 * SECURITY: contextBridge + contextIsolation
 * NEVER expose raw ipcRenderer.send
 */
const { contextBridge, ipcRenderer } = require('electron');

// ============================================
// SAFE API SURFACE - One method per action
// ============================================
// These are the ONLY things exposed to the renderer
const electronAPI = {
  // Scan network (defensive inventory only)
  scanNetwork: (targetCIDR) => ipcRenderer.invoke('scan-network', targetCIDR),

  // Get network interfaces
  getInterfaces: () => ipcRenderer.invoke('get-interfaces'),

  // Save scan result to DB
  saveScanResult: (devices, services) => ipcRenderer.invoke('save-scan-result', devices, services),

  // Get all devices from DB
  getAllDevices: () => ipcRenderer.invoke('get-all-devices'),

  // Get network topology
  getNetworkTopology: () => ipcRenderer.invoke('get-network-topology'),

  // Load project
  loadProject: (projectId) => ipcRenderer.invoke('load-project', projectId),

  // Save project
  saveProject: (projectData) => ipcRenderer.invoke('save-project', projectData),

  // Export report (PDF, CSV, JSON)
  exportReport: (format, options) => ipcRenderer.invoke('export-report', format, options),

  // Ask AI for explanation (defensive only)
  askAIExplanation: (findingId, context) => 
    ipcRenderer.invoke('ask-ai-explanation', findingId, context),

  // Get app version
  getVersion: () => ipcRenderer.invoke('get-version'),

  // Subscribe to scan results (ONE-WAY event, no send)
  onScanResult: (callback) => 
    ipcRenderer.on('scan-result', (_, data) => callback(data))
};

// ============================================
// EXPOSE VIA CONTEXT BRIDGE
// ============================================
// With contextIsolation=true, renderer and preload are separate contexts
// Renderer can ONLY access what's exposed here via window.electronAPI
contextBridge.exposeInMainWorld('electronAPI', electronAPI);
