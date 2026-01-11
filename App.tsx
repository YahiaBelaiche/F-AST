import React, { useState, useRef, useEffect } from 'react';
import { Send, Trash2, StopCircle, RefreshCw, Zap } from 'lucide-react';
import { GenerateContentResponse } from "@google/genai";
import { Message, AppStatus } from './types';
import { sendMessageStream, initChat } from './services/geminiService';
import { TerminalHeader } from './components/TerminalHeader';
import { MessageBubble } from './components/MessageBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Initial welcome message
  useEffect(() => {
    initChat();
    setMessages([
      {
        id: 'init-1',
        role: 'model',
        text: "Yo! I'm CodeYB. 🤖✨ \n\nI'm here to help you debug, write code, or just vibe out while we build cool stuff. What are we working on today? No cap, I'm ready.",
      }
    ]);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  // Adjust textarea height
  useEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = 'auto';
      textAreaRef.current.style.height = `${Math.min(textAreaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleDownload = async () => {
    // Priority: Try to install PWA
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallPrompt(null);
      }
      return;
    }

    // Fallback: Download Chat Log "System Dump"
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const header = `CODEYB_SYSTEM_LOG // ${timestamp}\n----------------------------------------\n\n`;
    const content = messages.map(msg => {
      const role = msg.role === 'user' ? 'USER_INPUT' : 'CODEYB_RESPONSE';
      return `[${role}] >>\n${msg.text}\n`;
    }).join('\n----------------------------------------\n\n');

    const blob = new Blob([header + content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CODEYB_SYS_CORE_${timestamp}.log`; // .log for hacker vibes
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSend = async () => {
    if (!input.trim() || status === AppStatus.THINKING || status === AppStatus.STREAMING) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    if (textAreaRef.current) textAreaRef.current.style.height = 'auto';
    
    setStatus(AppStatus.THINKING);

    const botMessageId = (Date.now() + 1).toString();
    // Add placeholder for bot message
    setMessages(prev => [...prev, {
      id: botMessageId,
      role: 'model',
      text: '',
      isStreaming: true
    }]);

    try {
      const stream = await sendMessageStream(userMessage.text);
      setStatus(AppStatus.STREAMING);

      let fullText = '';
      
      for await (const chunk of stream) {
        const chunkText = (chunk as GenerateContentResponse).text;
        if (chunkText) {
          fullText += chunkText;
          setMessages(prev => prev.map(msg => 
            msg.id === botMessageId 
              ? { ...msg, text: fullText } 
              : msg
          ));
        }
      }
      
      // Finalize message
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, isStreaming: false } 
          : msg
      ));
      setStatus(AppStatus.IDLE);
    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, text: "My bad, something glitched in the matrix. 😵‍💫 Try asking again?", isStreaming: false } 
          : msg
      ));
      setStatus(AppStatus.ERROR);
      // Reset status to idle after a brief error state so user can try again
      setTimeout(() => setStatus(AppStatus.IDLE), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    initChat(); // Reset history in service
    setMessages([{
      id: Date.now().toString(),
      role: 'model',
      text: "Chat cleared! Fresh start. What's the move? 🚀",
    }]);
  };

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto relative font-mono text-green-400">
      
      <TerminalHeader onDownload={handleDownload} />

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 scroll-smooth z-10 pb-32">
        <div className="space-y-6">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {status === AppStatus.THINKING && (
            <div className="flex items-center gap-2 text-green-500/60 text-sm animate-pulse ml-2">
              <Zap className="w-4 h-4" />
              <span>PROCESSING_INPUT...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className="p-4 bg-black/90 border-t border-green-500/50 backdrop-blur fixed bottom-0 left-0 right-0 z-20 max-w-5xl mx-auto">
        <div className="relative flex items-end gap-2 border border-green-500/30 bg-gray-900/50 p-2 shadow-[0_0_10px_rgba(0,255,65,0.1)]">
          
          {/* Decorative Input Elements */}
          <div className="absolute -top-3 left-4 bg-black px-2 text-[10px] text-green-500 uppercase tracking-widest border border-green-500/30">
            Command_Line
          </div>
          
          <div className="h-full flex flex-col justify-end pb-3 pl-2">
             <span className="text-green-500 font-bold text-lg select-none">{'>'}</span>
          </div>

          <textarea
            ref={textAreaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your code or question here..."
            className="w-full bg-transparent border-none text-green-100 placeholder-green-700/50 focus:ring-0 resize-none max-h-48 py-3 px-2 font-mono leading-relaxed"
            rows={1}
            disabled={status !== AppStatus.IDLE && status !== AppStatus.ERROR}
          />

          <div className="flex gap-2 pb-1">
             {/* Clear Button */}
             <button
              onClick={clearChat}
              className="p-2 text-green-700 hover:text-red-400 hover:bg-red-900/20 transition-colors border border-transparent hover:border-red-500/30 group relative"
              title="Clear History"
            >
              <Trash2 className="w-5 h-5" />
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-red-900 text-red-200 text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                RESET_SYSTEM
              </span>
            </button>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!input.trim() || (status !== AppStatus.IDLE && status !== AppStatus.ERROR)}
              className={`
                p-2 transition-all duration-200 border
                ${!input.trim() 
                  ? 'text-green-800 border-transparent cursor-not-allowed' 
                  : 'text-black bg-green-500 border-green-400 hover:bg-green-400 hover:shadow-[0_0_15px_rgba(0,255,65,0.6)]'
                }
              `}
            >
              {status === AppStatus.IDLE || status === AppStatus.ERROR ? (
                <Send className="w-5 h-5" />
              ) : (
                <RefreshCw className="w-5 h-5 animate-spin" />
              )}
            </button>
          </div>
        </div>
        
        {/* Footer info */}
        <div className="flex justify-between items-center mt-2 text-[10px] text-green-800 font-mono uppercase">
           <span>Gemini-3-Pro-Preview :: Connected</span>
           <span>Secure Channel :: Encrypted</span>
        </div>
      </div>
      
    </div>
  );
};

export default App;