import React from 'react';
import { Terminal, Battery, Wifi, Cpu, Download } from 'lucide-react';

interface TerminalHeaderProps {
  onDownload: () => void;
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = ({ onDownload }) => {
  return (
    <div className="w-full border-b border-green-500/50 bg-black/80 backdrop-blur p-4 flex items-center justify-between sticky top-0 z-20 shadow-[0_0_15px_rgba(0,255,65,0.2)]">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Terminal className="w-6 h-6 text-green-400 animate-pulse" />
          <div className="absolute -inset-1 bg-green-500/20 blur-sm rounded-full"></div>
        </div>
        <div>
          <h1 className="text-xl font-bold font-space tracking-wider text-green-400 uppercase">
            CodeYB<span className="animate-blink">_</span>
          </h1>
          <p className="text-[10px] text-green-600 font-mono tracking-widest uppercase">v3.0.0 // SYSTEM_ONLINE</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Mobile-friendly Install/Download Button */}
        <button 
          onClick={onDownload}
          className="flex items-center gap-2 bg-green-900/20 hover:bg-green-500/20 border border-green-500/40 text-green-400 px-3 py-1.5 text-xs font-mono uppercase transition-all active:scale-95 group"
          title="Download System Core"
        >
          <Download className="w-3 h-3 group-hover:animate-bounce" />
          <span className="hidden sm:inline">Download_Core</span>
          <span className="sm:hidden">GET</span>
        </button>

        <div className="items-center gap-4 text-green-700/80 text-xs font-mono hidden sm:flex">
          <div className="flex items-center gap-1">
            <Cpu className="w-3 h-3" />
            <span>RAM: OK</span>
          </div>
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3" />
            <span>NET: SECURE</span>
          </div>
          <div className="flex items-center gap-1">
            <Battery className="w-3 h-3" />
            <span>PWR: 99%</span>
          </div>
        </div>
      </div>
    </div>
  );
};