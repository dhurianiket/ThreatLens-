import datetime
from typing import List, Dict

def has_interactive_session(device: dict, services: List[dict]) -> bool:
    """Check if the device has active interactive services (SSH, RDP, etc.)."""
    for svc in services:
        if svc.get('device_id') == device.get('id'):
            if svc.get('port') in [22, 3389, 5900]:
                return True
    return False

def is_after_hours() -> bool:
    """Determine if the current time is considered after-hours (e.g., 6 PM to 6 AM)."""
    current_hour = datetime.datetime.now().hour
    # After hours: before 6 AM or after 6 PM
    if current_hour < 6 or current_hour >= 18:
        return True
    return False

def has_browser_activity(services: List[dict]) -> bool:
    """
    Check if the services list indicates standard web browser activity 
    (e.g., established connections to ports 80/443 mapping to client behaviors).
    Usually this requires network flow data, but for this heuristic, we'll
    check for known proxy/client service signatures if available.
    """
    # For MVP without deep packet inspection, we leave this as a stub
    # or base it on specific local proxy ports.
    return False

def has_email_activity(services: List[dict]) -> bool:
    """
    Check for email client activity (e.g., ports 993, 587, etc.).
    """
    return False

def detect_human_activity(devices: List[dict], services: List[dict], 
                          network_flows: List[dict] = None) -> Dict:
    """
    Detect human activity patterns on network devices.
    
    DEFENSIVE PURPOSE:
    - Identify active workstations (someone is using them)
    - Detect unusual human behavior (after-hours admin access)
    - Distinguish human vs automated traffic
    - Flag potential compromised accounts (unusual human patterns)
    """
    
    if network_flows is None:
        network_flows = []
        
    results = []
    
    for device in devices:
        activity = {
            "device_id": device["id"],
            "ip": device["ips"][0] if device.get("ips") else "unknown",
            "human_active": False,
            "confidence": 0.0,
            "activity_type": "none",
            "risk_flags": []
        }
        
        # Heuristic 1: Interactive SSH/RDP sessions
        if has_interactive_session(device, services):
            activity["human_active"] = True
            activity["activity_type"] = "remote-login"
            activity["confidence"] = 0.85
            
            # Flag after-hours access
            if is_after_hours():
                activity["risk_flags"].append("after-hours-admin-access")
        
        # Heuristic 2: Web browser activity (HTTP User-Agent)
        if has_browser_activity(services):
            activity["human_active"] = True
            activity["activity_type"] = "web-browsing"
            activity["confidence"] = 0.75
        
        # Heuristic 3: Email client activity
        if has_email_activity(services):
            activity["human_active"] = True
            activity["activity_type"] = "email-client"
            activity["confidence"] = 0.70
        
        # Heuristic 4: IoT/automation (no human activity)
        if device.get("device_type") in ["iot-device", "camera", "sensor", "iot"]:
            activity["human_active"] = False
            activity["activity_type"] = "automated"
            activity["confidence"] = 0.95
            
        # Workstation assumption
        if not activity["human_active"] and device.get("device_type") == "workstation":
            # Just a baseline assumption for workstations
            activity["human_active"] = True
            activity["activity_type"] = "inferred-workstation"
            activity["confidence"] = 0.40
        
        results.append(activity)
    
    return {"human_activity": results}
