import { useState } from 'react';
import { MOCK_FINDINGS, MOCK_DEVICES } from '../data/fixtures/mockData';
import { ShieldAlert, AlertTriangle, Info, ShieldCheck, Sparkles, X, TerminalSquare, ArrowLeft } from 'lucide-react';
import { Finding } from '../types';
import clsx from 'clsx';

export function Findings() {
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState<string | null>(null);

  const handleExplain = async () => {
    setIsAiLoading(true);
    setAiDraft(null);
    try {
      if (!window.electronAPI) {
        throw new Error("Electron API unavailable");
      }
      const result = await window.electronAPI.askAIExplanation(selectedFinding?.id || "", {});
      setAiDraft(result.explanation || 'No explanation returned');
    } catch (error) { 
      setAiDraft("AI unavailable"); 
    } finally { 
      setIsAiLoading(false); 
    }
  };

  const severityConfig = {
    critical: { icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10' },
    high: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    medium: { icon: Info, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    low: { icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  };

  return (
    <div className="flex h-full w-full overflow-hidden relative">
      {/* Findings List */}
      <div className={clsx(
        "p-4 sm:p-8 flex-1 overflow-auto transition-all bg-slate-950",
        selectedFinding ? "hidden lg:block lg:w-2/3" : "w-full"
      )}>
        <header className="mb-6">
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight">Findings</h1>
          <p className="text-sm text-slate-400 mt-1">Vulnerabilities, exposures, and configuration risks discovered.</p>
        </header>

        <div className="space-y-3 sm:space-y-4 pb-10">
          {MOCK_FINDINGS.map(finding => {
            const config = severityConfig[finding.severity];
            const Icon = config.icon;
            
            return (
              <div 
                key={finding.id} 
                onClick={() => setSelectedFinding(finding)}
                className={`bg-slate-900 border ${selectedFinding?.id === finding.id ? 'border-emerald-500/50 ring-1 ring-emerald-500/50' : 'border-slate-800 hover:border-slate-700'} rounded-lg p-4 sm:p-5 cursor-pointer transition-all`}
              >
                <div className="flex gap-3 sm:gap-4 items-start">
                  <div className={`p-2 rounded-md ${config.bg} ${config.color} shrink-0 mt-1`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2 sm:gap-4">
                      <h3 className="text-slate-200 font-medium leading-tight sm:truncate sm:shrink">{finding.title}</h3>
                      <div className="flex gap-2 shrink-0">
                        <span className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-400 capitalize">{finding.category}</span>
                        <span className={`text-xs font-medium px-2 py-1 rounded capitalize ${config.bg} ${config.color}`}>{finding.severity}</span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 mt-2 line-clamp-2">{finding.rationale}</p>
                    
                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs font-mono text-slate-500 items-center">
                      <div className="flex items-center gap-1.5">
                        <TerminalSquare className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Evidence: {finding.evidence_refs.join(', ')}</span>
                      </div>
                      <div className="hidden sm:block">•</div>
                      <div>Assets: {finding.affected_assets.join(', ')}</div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* AI Analysis Panel */}
      {selectedFinding && (
        <div className="absolute inset-0 z-10 lg:static lg:z-auto lg:w-1/3 lg:min-w-[400px] border-l-0 lg:border-l border-slate-800 bg-slate-900 lg:bg-slate-900/50 flex flex-col h-full overflow-hidden shrink-0">
          <div className="p-3 sm:p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950 lg:bg-slate-900 shrink-0">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setSelectedFinding(null)}
                className="lg:hidden p-1.5 mr-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-200"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="font-semibold text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                AI Analysis
              </h2>
            </div>
            <button 
              onClick={() => setSelectedFinding(null)}
              className="hidden lg:block p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
            <div>
              <h3 className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-2">Selected Finding</h3>
              <div className="text-sm font-medium text-slate-200">{selectedFinding.title}</div>
            </div>

            <div>
              <h3 className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-2">Affected Assets</h3>
              <div className="space-y-2">
                {selectedFinding.affected_assets.map(assetId => {
                  const asset = MOCK_DEVICES.find(d => d.id === assetId);
                  return asset ? (
                    <div key={assetId} className="text-sm font-mono text-slate-300 bg-slate-800/50 px-3 py-2 rounded border border-slate-800">
                      <div>{asset.hostname}</div>
                      <div className="text-xs text-slate-500">{asset.ips.join(', ')}</div>
                    </div>
                  ) : <span key={assetId}>{assetId}</span>
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-2">Remediation Guidance</h3>
              <div className="text-sm text-slate-300 leading-relaxed bg-slate-800/20 border border-slate-800 rounded-md p-4">
                {selectedFinding.remediation}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button 
                onClick={handleExplain}
                disabled={isAiLoading}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-500/20 py-2.5 rounded-md font-medium text-sm transition-colors disabled:opacity-50"
              >
                {isAiLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                    Querying Local Model...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Explain & Draft Report
                  </>
                )}
              </button>
            </div>

            {aiDraft && (
              <div className="mt-4 p-4 rounded-md border border-emerald-500/20 bg-emerald-500/5 relative">
                <div className="absolute top-0 right-0 p-2 text-[10px] uppercase font-mono text-emerald-500/50 bg-emerald-500/10 rounded-bl">
                  Ollama
                </div>
                <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {aiDraft}
                </div>
                <div className="mt-4 flex gap-2">
                   <button className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded transition-colors">
                     Copy to Clipboard
                   </button>
                   <button className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded transition-colors">
                     Add to Final Report
                   </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
