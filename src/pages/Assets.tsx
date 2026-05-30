import { useState } from 'react';
import { MOCK_DEVICES } from '../data/fixtures/mockData';
import { Search, Filter, Cpu, Target, Clock, ShieldAlert } from 'lucide-react';

export function Assets() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAssets = MOCK_DEVICES.filter(device => 
    device.hostname.toLowerCase().includes(searchTerm.toLowerCase()) || 
    device.ips.some(ip => ip.includes(searchTerm)) ||
    device.mac.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 pb-12 w-full max-w-7xl mx-auto space-y-6">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight">Assets</h1>
          <p className="text-sm text-slate-400 mt-1">Discovered devices on the local subnet.</p>
        </div>
        <div className="flex gap-3 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <div className="relative flex-1 lg:flex-none min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full lg:w-64 pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm text-slate-300 hover:text-slate-100 hover:border-slate-500 transition-colors shrink-0">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>
      </header>

      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-slate-950/50 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-6 font-medium">Hostname / IP</th>
              <th className="py-3 px-6 font-medium">MAC / Vendor</th>
              <th className="py-3 px-6 font-medium">Type</th>
              <th className="py-3 px-6 font-medium">Last Seen</th>
              <th className="py-3 px-6 font-medium">Trust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 border-t border-slate-800">
            {filteredAssets.map(device => {
              return (
                <tr key={device.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-200 group-hover:text-emerald-400 transition-colors">{device.hostname}</span>
                      <span className="text-sm text-slate-500 font-mono mt-1">{device.ips[0]}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-mono text-sm text-slate-300">{device.mac}</span>
                      <span className="text-xs text-slate-500 mt-1">{device.vendor}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-slate-500" />
                      <span className="text-sm text-slate-300 capitalize">{device.device_type}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-slate-400 text-sm">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(device.last_seen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      device.trust_state === 'known' ? 'bg-emerald-500/10 text-emerald-400' :
                      device.trust_state === 'unknown' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {device.trust_state.toUpperCase()}
                    </span>
                  </td>
                </tr>
              )
            })}
            
            {filteredAssets.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  <Target className="w-8 h-8 mx-auto text-slate-600 mb-3" />
                  <p>No assets found matching your criteria.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
