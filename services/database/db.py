import sqlite3
import json
from typing import List

DB_PATH = "data/threatlens.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with open("data/schemas/schema.sql", "r") as f:
        conn = get_connection()
        conn.executescript(f.read())
        conn.commit()

def save_scan_result(devices: List[dict], services: List[dict]):
    conn = get_connection()
    cursor = conn.cursor()
    for device in devices:
        cursor.execute("INSERT OR REPLACE INTO devices VALUES (?,?,?,?,?,?,?,?,?,?)",
            (device['id'], device.get('hostname'), json.dumps(device['ips']), device.get('mac'), device.get('vendor'), device.get('os_guess'), device['device_type'], device['first_seen'], device['last_seen'], device.get('trust_state', 'unknown')))
    for service in services:
        cursor.execute("INSERT INTO services (device_id,port,proto,name,version,banner,exposure_scope,confidence) VALUES (?,?,?,?,?,?,?,?)",
            (service['device_id'], service['port'], service['proto'], service.get('name'), service.get('version'), service.get('banner'), service.get('exposure_scope', 'local-subnet'), service.get('confidence')))
    conn.commit()
    conn.close()

def get_all_devices():
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM devices ORDER BY last_seen DESC")
    devices = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return devices
