import sys, json

def build_topology_graph(devices, services):
    nodes = []
    edges = []
    
    for device in devices:
        ips = device.get('ips', [])
        ip = ips[0] if ips else '0.0.0.0'
        role = classify_role(device)
        segment = identify_segment(ip)
        trust = assign_trust_zone(device)
        
        nodes.append({
            'id': device['id'],
            'ip': ip,
            'role': role,
            'segment': segment,
            'trust_zone': trust,
            'vendor': device.get('vendor', 'Unknown'),
            'device_type': device.get('device_type', 'unknown'),
            'coordinates': calculate_coordinates(role, segment, trust)
        })
        
    router_id = None
    for node in nodes:
        if node['role'] in ['core-router', 'edge-switch']:
            router_id = node['id']
            break
            
    # Add generic router connectivity
    if router_id:
        for node in nodes:
            if node['id'] != router_id:
                edges.append({
                    'source': router_id,
                    'target': node['id'],
                    'type': 'network-link',
                    'service': 'ip',
                    'port': 0,
                    'weight': 1.0
                })
                
    # Add service connections
    for svc in services:
        if router_id and svc['device_id'] != router_id:
            edges.append({
                'source': router_id,
                'target': svc['device_id'],
                'type': 'exposes',
                'service': svc.get('name', 'unknown'),
                'port': svc.get('port', 0),
                'weight': 2.0
            })
                
    return {
        'nodes': nodes,
        'edges': edges,
        'segments': [{'name': 'internal', 'cidr': '0.0.0.0/0', 'trust_level': 'medium'}],
        'critical_paths': []
    }

def classify_role(device: dict) -> str:
    dtype = device.get('device_type', 'unknown-device')
    if dtype == 'network-device':
        vendor = device.get('vendor', '') or ''
        return 'core-router' if 'cisco' in vendor.lower() else 'edge-switch'
    elif dtype in ['server', 'web-server', 'database']:
        return dtype
    elif dtype == 'workstation':
        return 'endpoint'
    elif dtype == 'printer' or dtype == 'iot':
        return 'iot-device'
    else:
        return 'unknown-device'

def identify_segment(ip: str) -> str:
    if ip.startswith('192.168.'):
        return 'internal'
    elif ip.startswith('10.'):
        return 'dmz'
    return 'public'

def assign_trust_zone(device: dict) -> str:
    state = device.get('trust_state', 'unknown')
    if state == 'known': return 'trusted'
    elif state == 'suspicious': return 'quarantine'
    return 'untrusted'

def calculate_coordinates(role: str, segment: str, trust: str) -> dict:
    layer_map = {
        'core-router': 1, 'edge-switch': 1,
        'server': 2, 'web-server': 2, 'database': 2,
        'endpoint': 3, 'workstation': 3,
        'iot-device': 4, 'unknown-device': 4
    }
    return {
        'x': layer_map.get(role, 4),
        'y': hash(segment) % 100,
        'layer': layer_map.get(role, 4)
    }

if __name__ == '__main__':
    input_data = sys.stdin.read()
    if input_data:
        try:
            data = json.loads(input_data)
            devices = data.get('devices', [])
            services = data.get('services', [])
            topo = build_topology_graph(devices, services)
            print(json.dumps(topo, indent=2))
        except Exception as e:
            print(json.dumps({"error": str(e)}))
    else:
        print(json.dumps({"error": "No input provided"}))
