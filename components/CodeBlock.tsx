import React, { useState } from 'react';
import { Copy, Check, Maximize2, X, Terminal, Minimize2 } from 'lucide-react';

interface CodeBlockProps {
  className?: string;
  children: React.ReactNode;
  inline?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ className, children }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Determine language and content
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'text';
  const codeContent = String(children).replace(/\n$/, '');
  
  // Basic inline check (if no language class and no newlines, likely inline)
  const isInline = !match && !codeContent.includes('\n');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(codeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isInline) {
    return (
      <code className="bg-gray-800 text-yellow-300 px-1.5 py-0.5 rounded-none border border-gray-600 text-[0.9em] font-mono">
        {children}
      </code>
    );
  }

  // The actual Code Window UI
  const CodeWindow = ({ expanded, onClose }: { expanded: boolean; onClose?: () => void }) => (
    <div className={`
      flex flex-col font-mono bg-black
      ${expanded 
        ? 'fixed inset-0 z-[60] w-full h-full' 
        : 'relative w-full my-4 border border-green-500/30 shadow-[0_0_10px_rgba(0,255,65,0.05)]'
      }
    `}>
      {/* Header / Title Bar */}
      <div className={`
        flex items-center justify-between px-3 py-2 bg-gray-900/90 backdrop-blur border-b border-green-500/30 select-none
        ${expanded ? 'pt-safe-top' : ''}
      `}>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${expanded ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
          <div className="flex items-center gap-1.5 text-green-500">
             <Terminal className="w-3.5 h-3.5" />
             <span className="text-xs font-bold tracking-widest uppercase">{language}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
           {expanded && (
             <span className="text-[10px] text-green-700 mr-2 hidden sm:inline">FULLSCREEN_MODE_ACTIVE</span>
           )}
           
           <button 
            onClick={handleCopy}
            className="p-1.5 hover:bg-green-500/10 text-gray-400 hover:text-green-400 transition-colors rounded-sm group relative"
            title="Copy"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            {copied && <span className="absolute -top-8 -left-2 bg-green-900 text-green-100 text-[10px] px-1 py-0.5">COPIED</span>}
          </button>

          <button 
            onClick={onClose || (() => setIsExpanded(!isExpanded))}
            className="p-1.5 hover:bg-green-500/10 text-gray-400 hover:text-green-400 transition-colors rounded-sm"
            title={expanded ? "Minimize" : "Maximize"}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className={`
        overflow-auto bg-black custom-scrollbar
        ${expanded ? 'flex-1 p-4 sm:p-8 pb-32' : 'max-h-80 p-3'}
      `}>
        <pre className="m-0 font-mono text-sm leading-relaxed text-gray-300">
          <code className={className}>
            {children}
          </code>
        </pre>
      </div>

      {/* Expanded Footer */}
      {expanded && (
        <div className="border-t border-green-500/30 bg-gray-900/90 p-2 flex justify-between items-center text-[10px] text-green-600 font-mono uppercase">
           <span>Ln {codeContent.split('\n').length}</span>
           <span>UTF-8 // CRLF</span>
        </div>
      )}
    </div>
  );

  return (
    <>
      <CodeWindow expanded={false} />
      
      {/* Render Fullscreen Modal Portal-style logic */}
      {isExpanded && (
         <div className="fixed inset-0 z-[60] bg-black animate-in fade-in duration-200">
            <CodeWindow expanded={true} onClose={() => setIsExpanded(false)} />
         </div>
      )}
    </>
  );
};