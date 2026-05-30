import { ReactNode, useState } from 'react';
import { 
  Activity, 
  ShieldAlert, 
  MonitorSmartphone, 
  Wifi, 
  Bluetooth, 
  FileText, 
  Settings,
  Menu,
  X
} from 'lucide-react';
import clsx from 'clsx';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: Activity },
  { name: 'Assets', path: '/assets', icon: MonitorSmartphone },
  { name: 'Findings', path: '/findings', icon: ShieldAlert },
  { name: 'Wireless', path: '/wireless', icon: Wifi },
  { name: 'Bluetooth', path: '/bluetooth', icon: Bluetooth },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between h-14 border-b border-slate-800 bg-slate-900 absolute top-0 left-0 right-0 z-30 px-4">
        <div className="flex items-center gap-2 text-emerald-500">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <span className="font-semibold tracking-tight text-white">ThreatLens</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-slate-950/80 z-20 backdrop-blur-sm" 
          onClick={() => setIsMobileMenuOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={clsx(
        "fixed md:static inset-y-0 left-0 z-20 w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 transition-transform duration-200 ease-in-out md:transform-none",
        isMobileMenuOpen ? "translate-x-0 mt-14" : "-translate-x-full md:translate-x-0 md:mt-0"
      )}>
        <div className="hidden md:flex h-16 items-center px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 text-emerald-500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <span className="font-semibold text-lg tracking-tight text-white">ThreatLens</span>
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 md:py-2 rounded-md transition-colors text-sm font-medium",
                  isActive 
                    ? "bg-slate-800 text-emerald-400" 
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                )}
              >
                <Icon className="w-5 h-5 md:w-4 md:h-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-800 shrink-0">
          <div className="bg-slate-800/50 rounded p-3 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Engine Active</span>
            </div>
            <span className="font-mono text-[10px]">v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950 pt-14 md:pt-0 relative flex flex-col">
        {children}
      </main>
    </div>
  );
}
