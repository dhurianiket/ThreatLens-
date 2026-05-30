import React, { useState, useEffect, useMemo } from 'react';
import { Activity, Server, Smartphone, Router, Shield, ShieldAlert, MonitorSmartphone } from 'lucide-react';

interface Node {
  id: string;
  ip: string;
  role: string;
  segment: string;
  trust_zone: string;
  vendor: string;
  device_type: string;
  coordinates: { x: number; y: number; layer: number; z?: number };
}

interface Edge {
  source: string;
  target: string;
  type: string;
  service: string;
  port: number;
  weight: number;
}

interface NetworkTopologyProps {
  nodes?: Node[];
  edges?: Edge[];
  isLoading?: boolean;
}

export function NetworkTopology({ nodes = [], edges = [], isLoading = false }: NetworkTopologyProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = useMemo(() => nodes.find(n => n.id === selectedNodeId), [nodes, selectedNodeId]);

  const layers = [1, 2, 3, 4];
  const layerNames = {
    1: 'Core Infrastructure',
    2: 'Servers & Services',
    3: 'Endpoints',
    4: 'IoT & Edge Devices',
  };

  // Group nodes by layer for rendering
  const nodesByLayer = useMemo(() => {
    const grouped: Record<number, Node[]> = { 1: [], 2: [], 3: [], 4: [] };
    nodes.forEach(node => {
      const l = node.coordinates?.layer || 4;
      if (grouped[l]) grouped[l].push(node);
      else grouped[4].push(node);
    });
    return grouped;
  }, [nodes]);

  const SVG_WIDTH = 1000;
  const SVG_HEIGHT = 600;

  // Calculate visual node positions
  const nodePositions = useMemo(() => {
    const positions: Record<string, { x: number, y: number }> = {};
    const layerWidth = SVG_WIDTH / 4;
    
    layers.forEach(layer => {
      const layerNodes = nodesByLayer[layer] || [];
      const x = (layer - 1) * layerWidth + (layerWidth / 2);
      
      layerNodes.forEach((node, index) => {
        const ySpacing = SVG_HEIGHT / (layerNodes.length + 1);
        const y = ySpacing * (index + 1);
        positions[node.id] = { x, y };
      });
    });
    
    return positions;
  }, [nodesByLayer]);

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center border border-slate-800 rounded-lg bg-slate-900/50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Analyzing Network Topology...</p>
        </div>
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center border border-slate-800 rounded-lg bg-slate-900/50">
        <p className="text-slate-500 text-sm">No topological data mapped yet. Run a discovery scan.</p>
      </div>
    );
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'core-router':
      case 'edge-switch':
        return <Router className="w-5 h-5" />;
      case 'server':
      case 'web-server':
      case 'database':
        return <Server className="w-5 h-5" />;
      case 'endpoint':
      case 'workstation':
        return <Smartphone className="w-5 h-5" />;
      case 'iot-device':
      default:
        return <MonitorSmartphone className="w-5 h-5" />;
    }
  };

  const getTrustColor = (trust: string) => {
    if (trust === 'trusted') return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
    if (trust === 'quarantine') return 'border-red-500/50 bg-red-500/10 text-red-400';
    return 'border-amber-500/50 bg-amber-500/10 text-amber-400';
  };

  return (
    <div className="flex flex-col h-[700px] border border-slate-800 rounded-lg bg-slate-900/40 overflow-hidden relative">
      <div className="flex-1 relative overflow-auto custom-scrollbar">
        <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="w-full h-full min-w-[800px] min-h-[500px]">
          {/* Layer Backgrounds */}
          {layers.map(layer => (
             <g key={`bg-${layer}`}>
               <rect
                 x={(layer - 1) * (SVG_WIDTH / 4)}
                 y={0}
                 width={SVG_WIDTH / 4}
                 height={SVG_HEIGHT}
                 fill={layer % 2 === 0 ? 'rgba(15, 23, 42, 0.4)' : 'transparent'}
               />
               <text 
                 x={(layer - 1) * (SVG_WIDTH / 4) + (SVG_WIDTH / 8)} 
                 y={30} 
                 fill="#64748b" 
                 fontSize="12" 
                 textAnchor="middle"
                 fontWeight="500"
               >
                 {layerNames[layer as keyof typeof layerNames]}
               </text>
             </g>
          ))}

          {/* Edges */}
          {edges.map((edge, i) => {
            const p1 = nodePositions[edge.source];
            const p2 = nodePositions[edge.target];
            if (!p1 || !p2) return null;
            return (
              <line
                key={`edge-${i}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#334155"
                strokeWidth={edge.weight || 1}
                strokeDasharray={edge.type === 'network-link' ? '0' : '4 4'}
                opacity={0.5}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map(node => {
            const pos = nodePositions[node.id];
            if (!pos) return null;
            const isSelected = selectedNodeId === node.id;
            const trustTheme = getTrustColor(node.trust_zone);
            
            return (
              <g 
                key={node.id} 
                transform={`translate(${pos.x - 20}, ${pos.y - 20})`}
                onClick={() => setSelectedNodeId(node.id)}
                className="cursor-pointer transition-transform hover:scale-110"
              >
                {isSelected && (
                  <circle cx="20" cy="20" r="28" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" className="animate-[spin_4s_linear_infinite]" />
                )}
                <rect 
                  width="40" 
                  height="40" 
                  rx="8" 
                  className={`transition-colors ${trustTheme}`}
                  strokeWidth="2"
                />
                <foreignObject x="10" y="10" width="20" height="20">
                  <div className="flex items-center justify-center w-full h-full text-current">
                     {getRoleIcon(node.role)}
                  </div>
                </foreignObject>
                <text x="20" y="55" fill="#e2e8f0" fontSize="10" textAnchor="middle" fontWeight="500">
                  {node.ip}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Details Panel Overlay */}
      {selectedNode && (
        <div className="absolute right-4 top-4 bottom-4 w-72 bg-slate-900 border border-slate-700/50 rounded-lg p-5 shadow-2xl overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium">Node Details</h3>
            <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">IP Address</div>
              <div className="text-sm text-slate-200 font-mono">{selectedNode.ip}</div>
            </div>
            
            <div>
              <div className="text-xs text-slate-500 mb-1">Role & Classification</div>
              <div className="text-sm text-sky-400 capitalize">{selectedNode.role.replace('-', ' ')}</div>
            </div>
            
            <div>
              <div className="text-xs text-slate-500 mb-1">Trust Zone</div>
              <div className={`text-sm inline-flex px-2 py-0.5 rounded-sm capitalize border ${getTrustColor(selectedNode.trust_zone)}`}>
                {selectedNode.trust_zone}
              </div>
            </div>
            
            <div>
              <div className="text-xs text-slate-500 mb-1">Segment</div>
              <div className="text-sm text-slate-300 capitalize">{selectedNode.segment}</div>
            </div>
            
            {selectedNode.vendor && selectedNode.vendor !== 'Unknown' && (
              <div>
                <div className="text-xs text-slate-500 mb-1">Hardware / Vendor</div>
                <div className="text-sm text-slate-300">{selectedNode.vendor}</div>
              </div>
            )}
            
            <div className="pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Connected Links</div>
              <div className="space-y-2">
                {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).slice(0, 5).map((e, idx) => (
                  <div key={idx} className="text-xs bg-slate-800/50 rounded px-2 py-1.5 flex justify-between">
                    <span className="text-slate-400">{e.type}</span>
                    <span className="text-slate-200 uppercase">{e.service !== 'ip' ? `${e.service}:${e.port}` : e.service}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
