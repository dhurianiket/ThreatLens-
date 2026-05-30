-- SQLite Schema for ThreatLens

CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  hostname TEXT,
  ips JSON NOT NULL,
  mac TEXT,
  vendor TEXT,
  os_guess TEXT,
  device_type TEXT NOT NULL,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  trust_state TEXT DEFAULT 'unknown'
);

CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  port INTEGER NOT NULL,
  proto TEXT NOT NULL,
  name TEXT,
  version TEXT,
  banner TEXT,
  exposure_scope TEXT DEFAULT 'local-subnet',
  confidence REAL,
  FOREIGN KEY (device_id) REFERENCES devices(id)
);

CREATE TABLE findings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  evidence_refs JSON,
  severity TEXT NOT NULL,
  confidence REAL,
  affected_assets JSON,
  rationale TEXT,
  remediation TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_devices_type ON devices(device_type);
CREATE INDEX idx_services_device ON services(device_id);
