export interface Device {
  id: string;
  hostname: string;
  ips: string[];
  mac: string;
  vendor: string;
  os_guess: string;
  device_type: string;
  first_seen: string;
  last_seen: string;
  trust_state: 'known' | 'unknown' | 'suspicious';
}

export interface Service {
  device_id: string;
  port: number;
  proto: string;
  name: string;
  version: string;
  banner: string;
  exposure_scope: string;
  confidence: number;
}

export interface Finding {
  id: string;
  title: string;
  category: string;
  evidence_refs: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  affected_assets: string[];
  rationale: string;
  remediation: string;
}

export interface IElectronAPI {
  scanNetwork: (targetCIDR?: string) => Promise<any>;
  getInterfaces: () => Promise<any[]>;
  loadProject: (projectId: string) => Promise<any>;
  saveProject: (projectData: any) => Promise<{ success: boolean, projectId: string }>;
  exportReport: (format: 'pdf' | 'csv' | 'json', options: any) => Promise<any>;
  askAIExplanation: (findingId: string, context: any) => Promise<any>;
  getVersion: () => Promise<{ version: string, name: string }>;
  onScanResult: (callback: (data: any) => void) => void;
  getNetworkTopology: () => Promise<any>;
  saveScanResult: (devices: any[], services: any[]) => Promise<any>;
  getAllDevices: () => Promise<any[]>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
