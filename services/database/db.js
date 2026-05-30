const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'data/threatlens.db');
const SCHEMA_PATH = path.join(process.cwd(), 'data/schemas/schema.sql');

function getConnection() {
  return new sqlite3.Database(DB_PATH);
}

function init_db() {
  const db = getConnection();
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schema, (err) => {
    if (err) {
      console.error('Failed to initialize database schema:', err);
    } else {
      console.log('Database schema initialized.');
    }
  });
  db.close();
}

function save_scan_result(devices, services) {
  const db = getConnection();
  db.serialize(() => {
    db.run("BEGIN TRANSACTION");
    const stmtDevices = db.prepare("INSERT OR REPLACE INTO devices VALUES (?,?,?,?,?,?,?,?,?,?)");
    devices.forEach(device => {
      stmtDevices.run(
        device.id, 
        device.hostname || null, 
        JSON.stringify(device.ips || []), 
        device.mac || null, 
        device.vendor || null, 
        device.os_guess || null, 
        device.device_type, 
        device.first_seen, 
        device.last_seen, 
        device.trust_state || 'unknown'
      );
    });
    stmtDevices.finalize();

    const stmtServices = db.prepare("INSERT INTO services (device_id,port,proto,name,version,banner,exposure_scope,confidence) VALUES (?,?,?,?,?,?,?,?)");
    services.forEach(service => {
      stmtServices.run(
        service.device_id,
        service.port,
        service.proto,
        service.name || null,
        service.version || null,
        service.banner || null,
        service.exposure_scope || 'local-subnet',
        service.confidence || null
      );
    });
    stmtServices.finalize();
    db.run("COMMIT");
  });
  db.close();
}

function get_all_devices() {
  return new Promise((resolve, reject) => {
    const db = getConnection();
    db.all("SELECT * FROM devices ORDER BY last_seen DESC", (err, rows) => {
      db.close();
      if (err) {
        reject(err);
      } else {
        // Parse IPs back to array
        const devices = rows.map(row => {
          try {
            row.ips = JSON.parse(row.ips);
          } catch(e) {
            row.ips = [];
          }
          return row;
        });
        resolve(devices);
      }
    });
  });
}

function get_all_services() {
  return new Promise((resolve, reject) => {
    const db = getConnection();
    db.all("SELECT * FROM services", (err, rows) => {
      db.close();
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

module.exports = {
  init_db,
  save_scan_result,
  get_all_devices,
  get_all_services
};
