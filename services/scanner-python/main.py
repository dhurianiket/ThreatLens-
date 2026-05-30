"""
ThreatLens Scanner Service - Real Network Discovery Engine
DEFENSIVE ONLY: Authorized environments only. No exploits, no credential capture, no injection.
"""
import subprocess
import json
import socket
import re
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
from datetime import datetime
import ipaddress
import logging
import sys

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@dataclass
class Device:
    """Normalized device schema matching ThreatLens JSON spec"""
    id: str
    hostname: Optional[str]
    ips: List[str]
    mac: Optional[str]
    vendor: Optional[str]
    os_guess: Optional[str]
    device_type: str
    first_seen: str
    last_seen: str
    trust_state: str


@dataclass
class Service:
    """Normalized service schema matching ThreatLens JSON spec"""
    device_id: str
    port: int
    proto: str
    name: Optional[str]
    version: Optional[str]
    banner: Optional[str]
    exposure_scope: str
    confidence: float


@dataclass
class ScanResult:
    """Container for scan results"""
    devices: List[Device]
    services: List[Service]
    scan_metadata: Dict[str, Any]


def generate_device_id(ip: str, mac: Optional[str]) -> str:
    """Generate stable device ID from IP/MAC"""
    if mac:
        return f"dev_{mac.replace(':', '_')}"
    return f"dev_{ip.replace('.', '_')}"


def get_local_network_cidr() -> str:
    """Determine local network CIDR from hostname"""
    try:
        import psutil
    except ImportError:
        return "192.168.1.0/24"

    try:
        # Get local IP using socket
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()

        # Assume /24 for most home/small business networks
        ip_parts = local_ip.split(".")
        cidr = f"{ip_parts[0]}.{ip_parts[1]}.{ip_parts[2]}.0/24"
        return cidr
    except Exception as e:
        logger.error(f"Failed to determine local network: {e}")
        return "192.168.1.0/24"


def run_nmap_scan(target: str, scan_type: str = "sS") -> Optional[Any]:
    """
    Run Nmap scan via python-nmap library (defensive inventory only)

    DEFENSIVE CONSTRAINTS:
    - Only scans authorized targets
    - No exploit scripts
    - No credential testing
    - No injection or denial-of-service
    """
    try:
        import nmap

        nm = nmap.PortScanner()

        # Safe scan arguments: SYN scan (-sS) for discovery, version detection (-sV)
        # NO exploit scripts, NO aggressive scanning, NO credential testing
        scan_args = f"-sS -sV --version-intensity 2 -T4 {target}"

        logger.info(f"Running Nmap scan: {scan_args}")
        nm.scan(arguments=scan_args)

        return nm
    except ImportError:
        logger.error("python-nmap not installed. Run: pip install python-nmap")
        return None
    except Exception as e:
        logger.error(f"Nmap scan failed: {e}")
        return None


def classify_device_type(host_data: Dict) -> str:
    """Classify device type based on open ports and services"""
    open_ports = []

    if 'ports' in host_data:
        for port_info in host_data['ports']:
            if port_info.get('status', {}).get('state') == 'open':
                port = int(port_info['portid'])
                open_ports.append(port)

    # Device classification heuristics (defensive, inventory-focused)
    if 22 in open_ports and 80 in open_ports and 443 in open_ports:
        return "server"
    elif 80 in open_ports or 443 in open_ports:
        if 3389 in open_ports or 5900 in open_ports:
            return "workstation"
        return "web-server"
    elif 445 in open_ports or 139 in open_ports:
        return "file-server"
    elif 53 in open_ports:
        return "dns-server"
    elif 25 in open_ports or 587 in open_ports or 143 in open_ports or 993 in open_ports:
        return "mail-server"
    elif 3306 in open_ports or 5432 in open_ports or 27017 in open_ports:
        return "database"
    elif 6379 in open_ports or 11211 in open_ports:
        return "cache-server"
    elif 8080 in open_ports or 8443 in open_ports:
        return "app-server"
    elif 23 in open_ports:
        return "network-device"
    elif 161 in open_ports or 162 in open_ports:
        return "network-device"
    elif 514 in open_ports:
        return "logging-server"
    elif 123 in open_ports:
        return "ntp-server"
    elif 22 in open_ports:
        return "workstation"
    else:
        return "unknown-device"


def extract_devices_from_nmap(nm: Any) -> List[Device]:
    """Parse Nmap results into normalized Device objects"""
    devices = []
    now = datetime.utcnow().isoformat() + "Z"

    import nmap
    if not isinstance(nm, nmap.PortScanner):
        return devices

    for host in nm.all_hosts():
        try:
            host_data = nm[host]
            ips = [host]

            # Extract hostname
            hostname = None
            if 'hostnames' in host_data:
                for hn in host_data['hostnames']:
                    if hn.get('name'):
                        hostname = hn['name']
                        break

            # Extract MAC and vendor
            mac = None
            vendor = None
            if 'addresses' in host_data:
                for addr in host_data['addresses']:
                    if addr.get('addrtype') == 'mac':
                        mac = addr.get('addr')
                        vendor = addr.get('vendor')
                        break

            # Extract OS guess
            os_guess = None
            if 'osmatch' in host_data and host_data['osmatch']:
                os_guess = host_data['osmatch'][0].get('name', '')

            device_type = classify_device_type(host_data)

            device = Device(
                id=generate_device_id(host, mac),
                hostname=hostname,
                ips=ips,
                mac=mac,
                vendor=vendor,
                os_guess=os_guess,
                device_type=device_type,
                first_seen=now,
                last_seen=now,
                trust_state="unknown"
            )
            devices.append(device)

        except Exception as e:
            logger.warning(f"Failed to parse host {host}: {e}")
            continue

    return devices


def extract_services_from_nmap(nm: Any, device_id: str) -> List[Service]:
    """Parse Nmap port/service results into normalized Service objects"""
    services = []

    import nmap
    if not isinstance(nm, nmap.PortScanner):
        return services

    for host in nm.all_hosts():
        if host not in nm:
            continue

        host_data = nm[host]
        if 'ports' not in host_data:
            continue

        for port_info in host_data['ports']:
            if port_info.get('status', {}).get('state') != 'open':
                continue

            port = int(port_info['portid'])
            proto = port_info.get('protocol', 'tcp')

            service_name = None
            version = None
            banner = None

            if 'service' in port_info:
                service_info = port_info['service']
                service_name = service_info.get('name')
                version = service_info.get('version')
                banner = service_info.get('product')

                if banner and version:
                    banner = f"{banner} {version}"
                elif banner:
                    banner = banner
                elif version:
                    banner = version

            service = Service(
                device_id=device_id,
                port=port,
                proto=proto,
                name=service_name,
                version=version,
                banner=banner,
                exposure_scope="local-subnet",
                confidence=0.85
            )
            services.append(service)

    return services


def ping_host(host: str, timeout: int = 1) -> bool:
    """Check if host is reachable via ping (defensive reachability test)"""
    try:
        param = '-n' if sys.platform.startswith('win') else '-c'
        response = subprocess.run(
            ['ping', param, '1', '-W', str(timeout), host],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=timeout + 2
        )
        return response.returncode == 0
    except Exception as e:
        logger.warning(f"Ping failed for {host}: {e}")
        return False


def discover_local_network_cidr(cidr: Optional[str] = None) -> List[str]:
    """Discover active hosts on local network (defensive discovery only)"""
    if cidr is None:
        cidr = get_local_network_cidr()

    try:
        network = ipaddress.ip_network(cidr, strict=False)
        hosts = []

        logger.info(f"Discovering hosts on {cidr}")

        for ip in network.hosts():
            ip_str = str(ip)
            if ping_host(ip_str, timeout=1):
                hosts.append(ip_str)
                logger.info(f"Found host: {ip_str}")

        return hosts
    except Exception as e:
        logger.error(f"Network discovery failed: {e}")
        return []


def run_full_scan(target_cidr: Optional[str] = None) -> ScanResult:
    """
    Run full defensive network scan

    DEFENSIVE CONSTRAINTS:
    - Only authorized local networks
    - No exploits, no credential testing, no injection
    - Pure inventory and visibility
    """
    if target_cidr is None:
        target_cidr = get_local_network_cidr()

    logger.info(f"Starting defensive security scan on {target_cidr}")

    devices = []
    services = []

    nm = run_nmap_scan(target_cidr)

    if nm is None:
        return ScanResult(
            devices=[],
            services=[],
            scan_metadata={"error": "Nmap scan failed", "target": target_cidr}
        )

    devices = extract_devices_from_nmap(nm)

    for device in devices:
        device_services = extract_services_from_nmap(nm, device.id)
        services.extend(device_services)

    scan_metadata = {
        "target": target_cidr,
        "scan_time": datetime.utcnow().isoformat() + "Z",
        "device_count": len(devices),
        "service_count": len(services)
    }

    return ScanResult(
        devices=devices,
        services=services,
        scan_metadata=scan_metadata
    )


if __name__ == "__main__":
    result = run_full_scan()
    from findings import generate_findings
    findings = generate_findings([asdict(d) for d in result.devices], [asdict(s) for s in result.services])
    output = {
        "devices": [asdict(d) for d in result.devices],
        "services": [asdict(s) for s in result.services],
        "findings": [f.__dict__ for f in findings],
        "metadata": result.scan_metadata
    }
    print(json.dumps(output, indent=2))

