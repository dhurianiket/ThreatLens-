export function PlaceholderPage({ title, description }: { title: string, description: string }) {
  return (
    <div className="p-4 sm:p-8 h-full flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <line x1="10" y1="9" x2="8" y2="9" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-slate-200">{title}</h2>
      <p className="text-slate-400 mt-2 max-w-sm">{description}</p>
    </div>
  );
}
