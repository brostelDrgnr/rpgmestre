
import React, { useEffect, useRef } from 'react';
import { ChatMessage, Language } from '../types';
import RetroButton from './RetroButton';
import { t } from '../utils/translations';
import { Dice6 } from 'lucide-react';

interface ChatBoxProps {
  messages: ChatMessage[];
  onRoll: (sides: number) => void;
  lang: Language;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onRoll, lang }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const renderMessageColor = (type: ChatMessage['type']) => {
    switch (type) {
      case 'crit': return 'text-green-400 font-bold';
      case 'fail': return 'text-red-500 font-bold';
      case 'roll': return 'text-[#ffff00]'; 
      case 'system': return 'text-[#ff981f] font-bold';
      case 'oracle': return 'text-purple-400 italic';
      default: return 'text-[#ffff00]';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1510]">
      {/* Chat Log Area */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed custom-scrollbar" ref={scrollRef}>
        {messages.map((msg) => {
          const parts = msg.text.split(': ');
          const hasName = parts.length > 1;
          
          return (
            <div key={msg.id} className="mb-1 border-b border-white/5 pb-0.5">
               <span className="text-[#6d6355] text-[9px] mr-2">[{msg.timestamp}]</span>
               {hasName ? (
                 <span className={renderMessageColor(msg.type)}>
                   <b className="text-white font-bold">{parts[0]}:</b> {parts.slice(1).join(': ')}
                 </span>
               ) : (
                 <span className={renderMessageColor(msg.type)}>
                   {msg.text}
                 </span>
               )}
            </div>
          );
        })}
        {messages.length === 0 && (
            <div className="text-gray-700 italic text-center mt-10">Histórico de conversas vazio.</div>
        )}
      </div>

      {/* Dice Tray Area */}
      <div className="h-12 bg-[#2b251e] border-t border-[#5b5346] flex items-center px-3 gap-1 overflow-x-auto shrink-0 shadow-inner">
        <span className="text-[#ff981f] text-[9px] font-bold mr-2 uppercase tracking-tighter">Dados:</span>
        <RetroButton onClick={() => onRoll(20)} className="text-[10px] h-7 px-2">d20</RetroButton>
        <RetroButton onClick={() => onRoll(12)} className="text-[10px] h-7 px-2">d12</RetroButton>
        <RetroButton onClick={() => onRoll(10)} className="text-[10px] h-7 px-2">d10</RetroButton>
        <RetroButton onClick={() => onRoll(8)} className="text-[10px] h-7 px-2">d8</RetroButton>
        <RetroButton onClick={() => onRoll(6)} className="text-[10px] h-7 px-2">d6</RetroButton>
        <RetroButton onClick={() => onRoll(4)} className="text-[10px] h-7 px-2">d4</RetroButton>
      </div>
    </div>
  );
};

export default ChatBox;
