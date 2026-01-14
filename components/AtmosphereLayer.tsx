
import React, { useEffect, useState } from 'react';
import { WeatherType, LightingType } from '../types';

interface AtmosphereLayerProps {
  weather: WeatherType;
  lighting: LightingType;
}

const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({ weather, lighting }) => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Track mouse to create a "Lantern" effect in night mode
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ 
        x: (e.clientX / window.innerWidth) * 100, 
        y: (e.clientY / window.innerHeight) * 100 
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (weather === 'sunny' && lighting === 'day') return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[100]">
      
      {/* --- RAIN EFFECT --- */}
      {weather === 'rain' && (
        <div className="absolute inset-0 z-20">
            {/* CSS-based Rain: Uses a repeating linear gradient animated via background-position */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-10 animate-[pulse_1s_infinite]"></div>
            
            {/* Front Rain Layer */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)`,
                backgroundSize: '2px 30px',
                animation: 'rain-fall 0.3s linear infinite'
              }}
            />
             {/* Back Rain Layer (Slower/Smaller) */}
             <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%)`,
                backgroundSize: '1px 20px',
                animation: 'rain-fall 0.5s linear infinite'
              }}
            />
            {/* Blue Tint Overlay for wet/cold feel */}
            <div className="absolute inset-0 bg-blue-900/10 mix-blend-overlay"></div>
        </div>
      )}

      {/* --- LIGHTING / NIGHT MODE --- */}
      {lighting === 'night' && (
        <div 
           className="absolute inset-0 z-10 transition-all duration-300 ease-out"
           style={{
             background: `radial-gradient(circle 250px at ${mousePos.x}% ${mousePos.y}%, transparent 0%, rgba(0,0,5,0.4) 40%, rgba(0,0,10,0.92) 100%)`
           }}
        >
           {/* Flicker effect for Torch realism */}
           <div className="absolute inset-0 animate-[pulse_3s_infinite] bg-orange-500/5 mix-blend-overlay pointer-events-none"></div>
        </div>
      )}

      <style>{`
        @keyframes rain-fall {
          0% { background-position: 0 0; }
          100% { background-position: 10px 100vh; }
        }
      `}</style>
    </div>
  );
};

export default AtmosphereLayer;
