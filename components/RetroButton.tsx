import React from 'react';

interface RetroButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'icon';
  active?: boolean;
}

const RetroButton: React.FC<RetroButtonProps> = ({ 
  children, 
  variant = 'primary', 
  active = false,
  className = '',
  ...props 
}) => {
  // Base styles for the stone/inventory button look
  const baseStyles = "relative font-bold transition-transform active:scale-95 outline-none";
  
  // Beveled border simulation using shadows and borders
  const bevelStyles = active 
    ? "bg-[#2b251e] border-t-2 border-l-2 border-[#2b251e] border-b-2 border-r-2 border-[#6d6355] translate-y-0.5" // Pressed state
    : "bg-[#5b5346] border-t-2 border-l-2 border-[#6d6355] border-b-2 border-r-2 border-[#2b251e] hover:bg-[#6d6355]"; // Normal state

  const textStyles = variant === 'danger' ? "text-red-400" : "text-[#ff981f]";
  
  return (
    <button 
      className={`${baseStyles} ${bevelStyles} ${textStyles} ${className} px-3 py-1 flex items-center justify-center`}
      {...props}
    >
      <span className="drop-shadow-[1px_1px_0_#000]">
        {children}
      </span>
    </button>
  );
};

export default RetroButton;