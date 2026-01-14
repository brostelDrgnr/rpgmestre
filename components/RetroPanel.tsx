
import React from 'react';

interface RetroPanelProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

/**
 * Enhanced OSRS Stone Panel:
 * Panel BG: #3d352b
 * Top/Left Border (Light/Bevel): #6d6355
 * Bottom/Right Border (Dark/Shadow): #2b251e
 */
const RetroPanel: React.FC<RetroPanelProps> = ({ children, className = '', title }) => {
  const isBorderless = className.includes('border-none');
  
  return (
    <div className={`bg-[#3d352b] ${!isBorderless ? 'border-t-4 border-l-4 border-[#6d6355] border-b-4 border-r-4 border-[#2b251e] shadow-xl' : ''} flex flex-col overflow-hidden ${className}`}>
      {title && (
        <div className="bg-[#2b251e] px-3 py-1.5 border-b-2 border-[#5b5346] flex items-center justify-between">
          <h2 className="text-[#ffff00] font-bold text-[10px] uppercase tracking-[0.2em] drop-shadow-[1px_1px_0_black]">
            {title}
          </h2>
          <div className="w-1.5 h-1.5 rounded-full bg-[#5b5346]" />
        </div>
      )}
      <div className="flex-1 flex flex-col relative overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </div>
  );
};

export default RetroPanel;
