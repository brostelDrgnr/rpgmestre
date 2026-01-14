
import React, { useState, useRef } from 'react';
import { MapPin, Language, PlayerCharacter, MapEntity, Role } from '../types';
import RetroButton from './RetroButton';
import { t } from '../utils/translations';
import { Castle, Skull, ArrowLeft, User, Eye, EyeOff, Brush, Layers, ChevronUp, ChevronDown, Sword } from 'lucide-react';

interface MapAtlasProps {
  pins: MapPin[];
  partyLocationId: string | null;
  onAddPin: (pin: MapPin) => void;
  onUpdatePin: (pin: MapPin) => void;
  onSetPartyLocation: (pinId: string) => void;
  partyRoster: PlayerCharacter[];
  globalBackgroundImage?: string;
  onSetGlobalBackground: (url: string) => void;
  lang: Language;
  role: Role;
  fogOfWarEnabled: boolean;
  onToggleFogOfWar: () => void;
  fogGrid: boolean[][];
  onUpdateFogGrid: (grid: boolean[][]) => void;
}

const MapAtlas: React.FC<MapAtlasProps> = ({ 
  pins, partyLocationId, onAddPin, onUpdatePin, onSetPartyLocation, 
  partyRoster, globalBackgroundImage, onSetGlobalBackground, lang,
  role, fogOfWarEnabled, onToggleFogOfWar, fogGrid, onUpdateFogGrid
}) => {
  const [currentViewId, setCurrentViewId] = useState<string | null>(null);
  const [activeFloor, setActiveFloor] = useState<number>(0);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const currentLocalPin = pins.find(p => p.id === currentViewId);

  const handleEntityMove = (entityId: string, newFloor: number) => {
    if (role !== 'dm' || !currentLocalPin) return;
    
    const updatedEntities = currentLocalPin.localMap?.entities.map(e => 
      e.id === entityId ? { ...e, floor: newFloor } : e
    ) || [];

    onUpdatePin({
      ...currentLocalPin,
      localMap: { ...currentLocalPin.localMap!, entities: updatedEntities }
    });
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (role !== 'dm' || !currentLocalPin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Se tiver uma entidade selecionada, move ela (incluindo pular andares se segurar Shift, por exemplo)
    if (selectedEntityId) {
       const updated = currentLocalPin.localMap?.entities.map(ent => 
         ent.id === selectedEntityId ? { ...ent, x, y } : ent
       ) || [];
       onUpdatePin({ ...currentLocalPin, localMap: { ...currentLocalPin.localMap!, entities: updated }});
       setSelectedEntityId(null);
    }
  };

  const visibleEntities = currentLocalPin?.localMap?.entities.filter(e => e.floor === activeFloor) || [];
  const entitiesAbove = currentLocalPin?.localMap?.entities.filter(e => e.floor > activeFloor) || [];
  const entitiesBelow = currentLocalPin?.localMap?.entities.filter(e => e.floor < activeFloor) || [];

  return (
    <div className="flex flex-col h-full relative select-none">
      {/* TOOLBAR SUPERIOR */}
      <div className="bg-[#2b251e] border-b border-[#5b5346] p-1 flex items-center justify-between z-50 shadow-lg">
        <div className="flex items-center gap-2">
          {currentViewId && (
            <RetroButton onClick={() => setCurrentViewId(null)} className="px-2 py-1"><ArrowLeft size={12} /></RetroButton>
          )}
          <span className="text-[#ff981f] font-bold text-xs uppercase px-2">
            {currentViewId ? `Explorando: ${currentLocalPin?.title}` : t(lang, 'map_title')}
          </span>
        </div>
      </div>

      {/* VIEWPORT DO MAPA */}
      <div 
        ref={containerRef}
        onClick={handleMapClick}
        className="flex-1 bg-[#1a1510] relative overflow-hidden cursor-crosshair"
        style={{
          backgroundImage: currentViewId 
            ? `url(${currentLocalPin?.localMap?.backgrounds[activeFloor] || "https://www.transparenttextures.com/patterns/aged-paper.png"})`
            : `url(${globalBackgroundImage || "https://www.transparenttextures.com/patterns/aged-paper.png"})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* ENTIDADES EM OUTROS ANDARES (Fantasmas/Sombras) */}
        {currentViewId && entitiesBelow.map(e => (
          <div key={e.id} className="absolute transform -translate-x-1/2 -translate-y-1/2 opacity-20 scale-75 blur-[1px] grayscale pointer-events-none" style={{ left: `${e.x}%`, top: `${e.y}%` }}>
             <div className="w-8 h-8 rounded-full border border-black bg-black/40 flex items-center justify-center">
                <Sword size={12} className="text-white" />
             </div>
          </div>
        ))}

        {/* ENTIDADES DO ANDAR ATUAL */}
        {currentViewId && visibleEntities.map(e => (
          <div
            key={e.id}
            onClick={(ev) => { ev.stopPropagation(); role === 'dm' && setSelectedEntityId(e.id); }}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 transition-all
              ${selectedEntityId === e.id ? 'scale-125 brightness-150 ring-2 ring-[#ffff00]' : 'hover:scale-110'}
            `}
            style={{ left: `${e.x}%`, top: `${e.y}%` }}
          >
            <div className={`w-10 h-10 rounded-full border-2 border-black flex items-center justify-center shadow-2xl relative
              ${e.type === 'hero' ? 'bg-blue-600' : 'bg-red-700'}
            `}>
              {e.type === 'hero' ? <User size={20} className="text-white" /> : <Skull size={20} className="text-white" />}
              
              {/* Menu de Ação Rápida (DM Only) */}
              {role === 'dm' && selectedEntityId === e.id && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex gap-1 bg-[#2b251e] p-1 border border-[#ffff00] rounded shadow-xl">
                   <button onClick={() => handleEntityMove(e.id, activeFloor + 1)} className="p-1 hover:bg-[#5b5346]"><ChevronUp size={14} /></button>
                   <button onClick={() => handleEntityMove(e.id, activeFloor - 1)} className="p-1 hover:bg-[#5b5346]"><ChevronDown size={14} /></button>
                </div>
              )}
            </div>
            <div className="absolute top-11 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 text-[#ffff00] text-[8px] px-1 font-bold rounded border border-[#5b5346]">
              {e.name}
            </div>
          </div>
        ))}

        {/* SELETOR DE ANDAR VERTICAL (Estilo Elevador Retro) */}
        {currentViewId && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-40 bg-[#2b251e]/80 border-2 border-[#5b5346] p-2 shadow-[0_0_15px_black]">
            <div className="text-[10px] text-[#ff981f] font-bold text-center mb-1 border-b border-[#5b5346] pb-1 uppercase">Andar</div>
            {[3, 2, 1, 0].map(f => (
              <button
                key={f}
                onClick={() => setActiveFloor(f)}
                className={`w-8 h-8 flex items-center justify-center font-bold border-2 transition-all
                  ${activeFloor === f ? 'bg-[#ff981f] text-black border-[#ffff00] scale-110' : 'bg-black text-[#6d6355] border-[#3d352b] hover:text-white'}
                `}
              >
                {f === 0 ? 'T' : f}
              </button>
            ))}
            <div className="mt-1 flex justify-center">
               <Layers size={14} className={activeFloor > 0 ? 'text-[#ffff00]' : 'text-[#6d6355]'} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapAtlas;
