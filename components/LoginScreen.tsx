
import React, { useState } from 'react';
import { Language, Role } from '../types';
import { t } from '../utils/translations';
import { Volume2, VolumeX } from 'lucide-react';

interface LoginScreenProps {
  onJoin: (role: Role, code: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onJoin, lang, setLang }) => {
  const [role, setRole] = useState<Role>('dm');
  const [roomCode, setRoomCode] = useState('');
  const [isMuted, setIsMuted] = useState(true);

  const handleEnter = () => {
    if (roomCode.trim()) {
      onJoin(role, roomCode.toUpperCase());
    }
  };

  return (
    <div className="h-screen w-full bg-black flex items-center justify-center relative overflow-hidden font-sans">
      
      {/* Background with Repeating Stone Texture */}
      <div className="absolute inset-0 z-0 bg-[#000]">
        <div className="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]"></div>
        {/* Simulated Fire Glows */}
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-orange-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute top-1/2 right-0 w-64 h-64 bg-orange-600/20 rounded-full blur-[100px] animate-pulse"></div>
      </div>

      {/* Main Login Box Container - OSRS Style Grey Box */}
      <div className="relative z-10 w-[400px] bg-[#353535] border-[3px] border-[#5d5d5d] shadow-[0_0_20px_black] p-1">
        
        {/* Inner Border */}
        <div className="border border-[#1a1a1a] p-4 flex flex-col items-center">
            
            {/* Logo Area */}
            <div className="mb-6 text-center">
                <h1 className="text-5xl font-black text-[#ff981f] drop-shadow-[2px_2px_0_black] tracking-tighter">
                    DM SCAPE
                </h1>
                <div className="flex gap-4 justify-center mt-2 text-[#cccccc] text-xs font-bold">
                    <span>RUNE-LIKE</span>
                    <span>•</span>
                    <span>V 5.0</span>
                </div>
            </div>

            {/* Content Area */}
            <div className="w-full bg-black/30 border border-[#5d5d5d] p-4 mb-4">
                <div className="flex w-full mb-4 bg-[#1a1a1a] p-1 gap-1">
                    <button 
                        onClick={() => setRole('dm')}
                        className={`flex-1 py-2 text-sm font-bold border ${role === 'dm' ? 'bg-[#5d5d5d] text-[#ffff00] border-[#8a8a8a]' : 'bg-[#2b2b2b] text-[#8a8a8a] border-[#3d3d3d] hover:text-[#cccccc]'}`}
                    >
                        {t(lang, 'login_create')}
                    </button>
                    <button 
                        onClick={() => setRole('player')}
                        className={`flex-1 py-2 text-sm font-bold border ${role === 'player' ? 'bg-[#5d5d5d] text-[#ffff00] border-[#8a8a8a]' : 'bg-[#2b2b2b] text-[#8a8a8a] border-[#3d3d3d] hover:text-[#cccccc]'}`}
                    >
                        {t(lang, 'login_join')}
                    </button>
                </div>

                <div className="text-center mb-6">
                    <p className="text-[#ff981f] text-xs mb-2">{role === 'dm' ? t(lang, 'login_master_desc') : t(lang, 'login_player_desc')}</p>
                    
                    <div className="bg-[#1a1a1a] border border-[#5d5d5d] p-1 px-2 flex flex-col items-start">
                        <label className="text-[#ffff00] text-[10px] uppercase font-bold mb-1">{t(lang, 'login_code_label')}:</label>
                        <div className="flex w-full items-center">
                            <input 
                                value={roomCode}
                                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                placeholder="TAVERN"
                                className="w-full bg-transparent text-white font-bold outline-none uppercase tracking-widest"
                                autoFocus
                            />
                            <div className="w-2 h-4 bg-[#ffff00] animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Big Red Buttons */}
                <button 
                    onClick={handleEnter}
                    className="w-full bg-gradient-to-b from-[#8b0000] to-[#500000] border-2 border-[#a00000] py-2 text-white font-bold text-lg hover:brightness-125 active:brightness-90 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                >
                    {t(lang, 'login_enter')}
                </button>
            </div>

            {/* Bottom Controls */}
            <div className="w-full flex justify-between items-center px-2">
                 <button onClick={() => setIsMuted(!isMuted)} className="text-[#8a8a8a] hover:text-white">
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                 </button>
                 <button onClick={() => setLang(lang === 'en' ? 'pt' : 'en')} className="text-[#8a8a8a] font-bold text-xs hover:text-white border border-[#5d5d5d] px-2 py-1">
                    LANGUAGE: {lang.toUpperCase()}
                 </button>
            </div>

        </div>
      </div>

      {/* Decorative Torches (CSS Only) */}
      <style>{`
        .torch-container {
            position: absolute;
            bottom: 20%;
            width: 800px;
            display: flex;
            justify-content: space-between;
            pointer-events: none;
        }
      `}</style>
      <div className="torch-container">
          <div className="w-4 h-32 bg-[#1a1a1a] relative">
              <div className="absolute -top-10 -left-4 w-12 h-12 bg-orange-500 rounded-full blur-lg animate-pulse"></div>
              <div className="absolute -top-8 -left-2 w-8 h-8 bg-yellow-300 rounded-full blur-md animate-bounce"></div>
          </div>
          <div className="w-4 h-32 bg-[#1a1a1a] relative">
              <div className="absolute -top-10 -left-4 w-12 h-12 bg-orange-500 rounded-full blur-lg animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute -top-8 -left-2 w-8 h-8 bg-yellow-300 rounded-full blur-md animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
      </div>

    </div>
  );
};

export default LoginScreen;
