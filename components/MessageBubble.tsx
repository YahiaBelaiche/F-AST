import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { Bot, User } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] gap-2 sm:gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`
          w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center border 
          ${isUser 
            ? 'border-cyan-500 bg-cyan-950/30 text-cyan-400' 
            : 'border-green-500 bg-green-950/30 text-green-400'
          }
        `}>
          {isUser ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-5 h-5 sm:w-6 sm:h-6" />}
        </div>

        {/* Content Bubble */}
        <div className={`
          relative p-3 sm:p-4 border shadow-lg backdrop-blur-sm overflow-hidden w-full
          ${isUser 
            ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-100' 
            : 'border-green-500/50 bg-black/80 text-green-100'
          }
        `}>
          {/* Decorative Corners for Robotic feel */}
          <div className={`absolute top-0 w-2 h-2 border-t border-l ${isUser ? 'left-0 border-cyan-400' : 'left-0 border-green-400'}`}></div>
          <div className={`absolute top-0 w-2 h-2 border-t border-r ${isUser ? 'right-0 border-cyan-400' : 'right-0 border-green-400'}`}></div>
          <div className={`absolute bottom-0 w-2 h-2 border-b border-l ${isUser ? 'left-0 border-cyan-400' : 'left-0 border-green-400'}`}></div>
          <div className={`absolute bottom-0 w-2 h-2 border-b border-r ${isUser ? 'right-0 border-cyan-400' : 'right-0 border-green-400'}`}></div>

          {/* Header for Message */}
          <div className={`text-[10px] uppercase font-bold tracking-widest mb-2 flex items-center gap-2 ${isUser ? 'text-cyan-600 justify-end' : 'text-green-600'}`}>
            {isUser ? <span>&lt;USER_INPUT&gt;</span> : <span>&lt;BUDDY_RESPONSE&gt;</span>}
            {message.isStreaming && <span className="inline-block w-2 h-2 bg-green-500 animate-pulse rounded-full"></span>}
          </div>

          <div className={`prose prose-invert max-w-none text-sm leading-relaxed font-mono
            ${isUser ? 'prose-p:text-cyan-100' : 'prose-p:text-green-100'}
            prose-p:mb-3 prose-p:last:mb-0
            prose-strong:text-white prose-headings:text-white prose-a:text-yellow-400
          `}>
            <ReactMarkdown
              components={{
                code(props) {
                  return <CodeBlock {...props} />;
                }
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};