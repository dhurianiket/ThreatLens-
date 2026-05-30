import { useState, useEffect } from "react";
import { Activity, ShieldAlert, MonitorSmartphone, Target, Network } from "lucide-react";
import { MOCK_DEVICES, MOCK_FINDINGS } from "../data/fixtures/mockData";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { Device, Finding } from "../types";
import { NetworkTopology } from "../components/NetworkTopology";

const scanActivityData = [
  { time: '08:00', assets: 2, findings: 0 },
  { time: '09:00', assets: 4, findings: 1 },
  { time: '10:00', assets: 4, findings: 1 },
  { time: '11:00', assets: 5, findings: 2 },
  { time: '12:00', assets: 4, findings: 3 },
  { time: '13:00', assets: 6, findings: 3 },
  { time: '14:00', assets: 6, findings: 3 },
];

function MetricCard({ title, value, icon: Icon, trend }: { title: string, value: string | number, icon: any, trend?: string }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
        <div className="p-2 bg-slate-800/50 rounded-md text-emerald-500">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <div className="text-3xl font-semibold text-slate-100">{value}</div>
        {trend && <div className="text-xs text-slate-500 mt-2">{trend}</div>}
      </div>
    </div>
  );
}

export function Dashboard() {
  const [devices, setDevices] = useState<Device[]>(MOCK_DEVICES);
  const [findings, setFindings] = useState<Finding[]>(MOCK_FINDINGS);
  const [topology, setTopology] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'topology'>('overview');
  const [status, setStatus] = useState<'idle' | 'scanning' | 'complete' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Load existing devices on mount (if available in electron)
  useEffect(() => {
    const loadData = async () => {
      if (window.electronAPI) {
        try {
          const data = await window.electronAPI.getAllDevices();
          if (data && data.length > 0) setDevices(data);
          
          const topoData = await window.electronAPI.getNetworkTopology?.();
          if (topoData) setTopology(topoData);
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadData();
  }, []);

  const handleScan = async () => {
    if (!window.electronAPI) {
      setError("Electron API not available in browser mode.");
      return;
    }
    
    setStatus('scanning');
    setError(null);
    try {
      const result = await window.electronAPI.scanNetwork();
      await window.electronAPI.saveScanResult(result.devices, result.services);
      if (result.devices) setDevices(result.devices);
      if (result.findings) setFindings(result.findings);
      
      const topoData = await window.electronAPI.getNetworkTopology?.();
      if (topoData) setTopology(topoData);
      
      setStatus('complete');
    } catch (err: any) { 
      setError(err.message || "An error occurred during scan"); 
      setStatus('error'); 
    }
  };

  return (
    <div className="p-4 sm:p-8 pb-12 w-full max-w-7xl mx-auto space-y-6 sm:space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight">Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Local subnet status and active discoveries.</p>
        </div>
        <div className="w-full md:w-auto">
          <button 
            onClick={handleScan}
            disabled={status === 'scanning'}
            className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 md:py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {status === 'scanning' ? (
              <>
                 <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 Scanning...
              </>
            ) : "Run Discovery Scan"}
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* TABS */}
      <div className="flex border-b border-slate-800">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'overview' ? 'text-white border-emerald-500' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
        >
          <Activity className="w-4 h-4" />
          Overview
        </button>
        <button 
          onClick={() => setActiveTab('topology')}
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'topology' ? 'text-white border-emerald-500' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
        >
          <Network className="w-4 h-4" />
          NetworkPose Topology
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard 
              title="Total Assets" 
              value={devices.length} 
              icon={MonitorSmartphone}
              trend={status === 'complete' ? "Just updated" : "Available offline"}
            />
        <MetricCard 
          title="Active Findings" 
          value={findings.length} 
          icon={ShieldAlert}
          trend={findings.length > 0 ? `${findings.filter(f => f.severity === 'high').length} high priority` : "Network secure"}
        />
        <MetricCard 
          title="Scan Status" 
          value={status.charAt(0).toUpperCase() + status.slice(1)} 
          icon={Activity}
          trend={status === 'scanning' ? "Discovery in progress..." : "Ready"}
        />
        <MetricCard 
          title="Threat Score" 
          value={findings.length === 0 ? 'A' : findings.some(f => f.severity === 'high') ? 'C' : 'B'} 
          icon={Target}
          trend={`Based on ${devices.length} assets`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-slate-100 font-medium mb-6">Discovery Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scanActivityData}>
                <defs>
                  <linearGradient id="colorAssets" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="assets" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAssets)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-800">
            <h3 className="text-slate-100 font-medium">Recent Findings</h3>
          </div>
          <div className="p-0 flex-1 overflow-auto">
            {findings.map(finding => (
              <div key={finding.id} className="p-4 border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors last:border-0">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-2 h-2 rounded-full ${finding.severity === 'high' ? 'bg-red-500' : finding.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                  <span className="text-sm font-medium text-slate-200 line-clamp-1">{finding.title}</span>
                </div>
                <div className="text-xs text-slate-500 capitalize pl-5">{finding.category}</div>
              </div>
            ))}
            {findings.length === 0 && (
               <div className="p-8 text-center text-slate-500 text-sm">
                 No vulnerabilities detected.
               </div>
            )}
          </div>
        </div>
      </div>
    </>
    ) : (
      <div className="pt-2">
        <NetworkTopology 
          nodes={topology?.nodes || []} 
          edges={topology?.edges || []} 
          isLoading={status === 'scanning'} 
        />
      </div>
    )}
    </div>
  );
}
