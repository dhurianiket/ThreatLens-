/**
 * ThreatLens - Electron Main Process
 * SECURITY-PRIORITY: contextIsolation=true, nodeIntegration=false, safe IPC
 */
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { init_db, save_scan_result, get_all_devices } = require('../../services/database/db');

// ============================================
// SECURITY SETTINGS - DO NOT DISABLE
// ============================================
const WEB_PREFERENCES = {
  contextIsolation: true,     // MUST be true - separates renderer from Node
  nodeIntegration: false,     // MUST be false - no require() in renderer
  sandbox: true,              // Enable sandbox
  preload: path.join(__dirname, 'preload.js')
};

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: WEB_PREFERENCES,
    backgroundColor: '#0f172a',  // slate-900
    show: false,
    autoHideMenuBar: true
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ============================================
// SAFE IPC HANDLERS - One method per action
// ============================================
// NEVER expose raw ipcRenderer.send - use ipcMain.handle with validation

// Scan network (defensive only)
ipcMain.handle('scan-network', async (event, targetCIDR) => {
  // VALIDATE INPUT - defensive scope only
  if (targetCIDR && !isValidCIDR(targetCIDR)) {
    throw new Error('Invalid CIDR. Authorized networks only.');
  }

  return new Promise((resolve, reject) => {
    // Spawn Python scanner as child process
    const scanner = spawn('python', ['services/scanner-python/main.py', targetCIDR || '']);

    let output = '';
    let error = '';

    scanner.stdout.on('data', (data) => {
      output += data.toString();
    });

    scanner.stderr.on('data', (data) => {
      error += data.toString();
      console.error('Scanner stderr:', data.toString());
    });

    scanner.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Scanner exited with code ${code}: ${error}`));
        return;
      }

      try {
        const result = JSON.parse(output);
        resolve(result);
      } catch (e) {
        reject(new Error(`Failed to parse scanner output: ${e.message}`));
      }
    });

    scanner.on('error', (err) => {
      reject(new Error(`Failed to start scanner: ${err.message}`));
    });
  });
});

// Get network interfaces
ipcMain.handle('get-interfaces', async () => {
  return new Promise((resolve, reject) => {
    const scanner = spawn('python', ['services/scanner-python/main.py', '--interfaces']);

    let output = '';

    scanner.stdout.on('data', (data) => {
      output += data.toString();
    });

    scanner.on('close', (code) => {
      if (code === 0) {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          resolve([]);
        }
      } else {
        resolve([]);
      }
    });
  });
});

// Load project
ipcMain.handle('load-project', async (event, projectId) => {
  // Validate projectId - no path traversal
  if (!/^[a-zA-Z0-9_-]+$/.test(projectId)) {
    throw new Error('Invalid project ID');
  }
  // TODO: Load from SQLite
  return { id: projectId, name: 'Sample Project', devices: [], services: [] };
});

// Save project
ipcMain.handle('save-project', async (event, projectData) => {
  // Validate data - no injection
  if (!projectData || typeof projectData !== 'object') {
    throw new Error('Invalid project data');
  }
  // TODO: Save to SQLite
  return { success: true, projectId: 'proj_' + Date.now() };
});

// Export report
ipcMain.handle('export-report', async (event, format, options) => {
  const allowedFormats = ['pdf', 'csv', 'json'];
  if (!allowedFormats.includes(format)) {
    throw new Error(`Invalid format. Allowed: ${allowedFormats.join(', ')}`);
  }
  // TODO: Generate report
  return { success: true, path: `/tmp/report.${format}` };
});

// Ask AI for explanation (defensive only)
ipcMain.handle('ask-ai-explanation', async (event, findingId, context) => {
  // Validate findingId
  if (!/^[a-zA-Z0-9_-]+$/.test(findingId)) {
    throw new Error('Invalid finding ID');
  }

  // Call AI orchestrator
  return new Promise((resolve, reject) => {
    const ai = spawn('python', ['services/ai-orchestrator/main.py', findingId]);

    let output = '';

    ai.stdout.on('data', (data) => {
      output += data.toString();
    });

    ai.on('close', (code) => {
      if (code === 0) {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          resolve({ explanation: 'AI unavailable', findingId });
        }
      } else {
        resolve({ explanation: 'AI unavailable', findingId });
      }
    });
  });
});

// Get version
ipcMain.handle('get-version', async () => {
  return { version: '1.0.0', name: 'ThreatLens' };
});

// ============================================
// HELPER FUNCTIONS
// ============================================
function isValidCIDR(cidr) {
  // Basic CIDR validation - defensive scope
  const cidrRegex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/(\d{1,2})$/;
  return cidrRegex.test(cidr);
}

// ============================================
// APP LIFECYCLE
// ============================================
app.whenReady().then(() => {
  init_db();
  createWindow();
});

ipcMain.handle('save-scan-result', async (event, devices, services) => { 
  save_scan_result(devices, services); 
  return { success: true }; 
});

ipcMain.handle('get-all-devices', async () => { 
  return get_all_devices(); 
});

ipcMain.handle('get-network-topology', async () => {
  const devices = await get_all_devices();
  const services = await require('../../services/database/db').get_all_services();
  
  return new Promise((resolve) => {
    const mapper = spawn('python', ['services/network-topology/mapper.py']);
    let output = '';
    
    mapper.stdout.on('data', (data) => output += data.toString());
    
    mapper.on('close', () => {
      try {
        resolve(JSON.parse(output));
      } catch(e) {
        resolve({ nodes: [], edges: [], segments: [] });
      }
    });
    
    mapper.stdin.write(JSON.stringify({ devices, services }));
    mapper.stdin.end();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
