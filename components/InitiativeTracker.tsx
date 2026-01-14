
import React, { useState } from 'react';
import { InitiativeEntry, PlayerCharacter, Language, Role } from '../types';
import { Skull, Shield, Plus, Edit2, Trash2, X, Save, Users, Sword, Heart, EyeOff, Eye } from 'lucide-react';
import RetroButton from './RetroButton';
import { t } from '../utils/translations';

interface InitiativeTrackerProps {
  entries: InitiativeEntry[];
  setEntries: React.Dispatch<React.SetStateAction<InitiativeEntry[]>>;
  onNextTurn: () => void;
  roster: PlayerCharacter[]; 
  lang: Language;
  role: Role; // Added Role
}

const InitiativeTracker: React.FC<InitiativeTrackerProps> = ({ entries, setEntries, onNextTurn, roster, lang, role }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [secretName, setSecretName] = useState(''); // DM Secret
  const [init, setInit] = useState(10);
  const [hp, setHp] = useState(10);
  const [maxHp, setMaxHp] = useState(10);
  const [isEnemy, setIsEnemy] = useState(true);

  const startAdd = () => {
    setEditId(null);
    setName('');
    setSecretName('');
    setInit(Math.floor(Math.random() * 20) + 1);
    setHp(10);
    setMaxHp(10);
    setIsEnemy(true);
    setIsEditing(true);
  };

  const startEdit = (entry: InitiativeEntry) => {
    if (role !== 'dm') return; // Players cannot edit via modal

    setEditId(entry.id);
    setName(entry.name);
    setSecretName(entry.secretName || '');
    setInit(entry.initiative);
    setHp(entry.hp);
    setMaxHp(entry.maxHp);
    setIsEnemy(entry.isEnemy);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (editId) {
      // Edit existing
      setEntries(prev => prev.map(e => e.id === editId ? {
        ...e,
        name,
        secretName: secretName || undefined,
        initiative: Number(init),
        hp: Number(hp),
        maxHp: Number(maxHp),
        isEnemy
      } : e).sort((a, b) => b.initiative - a.initiative));
    } else {
      // Add new
      // Added missing conditions: [] to satisfy InitiativeEntry interface
      const newEntry: InitiativeEntry = {
        id: Date.now().toString(),
        name,
        secretName: secretName || undefined,
        initiative: Number(init),
        hp: Number(hp),
        maxHp: Number(maxHp),
        isEnemy,
        conditions: []
      };
      setEntries(prev => [...prev, newEntry].sort((a, b) => b.initiative - a.initiative));
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (editId) {
      setEntries(prev => prev.filter(e => e.id !== editId));
      setIsEditing(false);
    }
  };

  const handleReveal = (id: string) => {
      setEntries(prev => prev.map(e => {
          if (e.id === id && e.secretName) {
              return { ...e, name: e.secretName, secretName: undefined }; // Swap
          }
          return e;
      }));
  };

  const importParty = () => {
    if (role !== 'dm') return;
    
    const currentIds = new Set(entries.map(e => e.id));
    // Added missing conditions and ac mapping to satisfy InitiativeEntry interface
    const newEntries: InitiativeEntry[] = roster
      .filter(p => !currentIds.has(p.id)) 
      .map(p => ({
        id: p.id,
        name: p.name,
        initiative: Math.floor(Math.random() * 20) + 1, 
        hp: p.hp,
        maxHp: p.maxHp,
        ac: p.ac,
        isEnemy: false,
        conditions: p.conditions
      }));
      
    setEntries(prev => [...prev, ...newEntries].sort((a, b) => b.initiative - a.initiative));
  };

  const handleQuickAction = (e: React.MouseEvent, id: string, amount: number) => {
    e.stopPropagation(); 
    if (role !== 'dm') return; // Players can't change HP directly from tracker (usually)
    
    setEntries(prev => prev.map(entry => {
      if (entry.id === id) {
        const newHp = Math.min(entry.maxHp, Math.max(0, entry.hp + amount));
        return { ...entry, hp: newHp };
      }
      return entry;
    }));
  };

  return (
    <div className="flex flex-col h-full p-2 relative">
      <div className="flex justify-between items-center mb-2 px-1">
        <span className="text-[#ff981f] text-xs uppercase font-bold">{t(lang, 'turn_order')}</span>
        
        {role === 'dm' && (
            <div className="flex gap-2">
                <RetroButton onClick={importParty} className="text-xs px-2" title={t(lang, 'import_party')} variant="primary">
                    <div className="flex items-center gap-1">
                    <Users size={14} /> 
                    <span className="hidden sm:inline text-[10px]">{t(lang, 'import_party')}</span>
                    </div>
                </RetroButton>
                <RetroButton onClick={startAdd} className="text-xs px-2" variant="icon">
                    <Plus size={14} />
                </RetroButton>
                <RetroButton onClick={onNextTurn} className="text-xs">{t(lang, 'next_turn')}</RetroButton>
            </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-1 pb-16">
        {entries.map((entry, index) => {
           const hasSecret = !!entry.secretName;
           // If DM, show Secret Name prominently or next to Public.
           // If Player, show ONLY Public Name.
           const displayName = entry.name;
           
           return (
            <div 
                key={entry.id} 
                onClick={() => startEdit(entry)}
                className={`
                flex items-center justify-between p-2 border border-[#2b251e] transition-colors group relative overflow-hidden
                ${index === 0 ? 'bg-[#5b5346]/80 border-[#ffff00]/50' : 'bg-[#2b2b2b]/60'}
                ${role === 'dm' ? 'cursor-pointer hover:bg-[#3d352b]' : ''}
                `}
            >
                {/* Visual Health Bar (Visible to all? Maybe hide precise HP for players?) */}
                <div 
                className={`absolute bottom-0 left-0 h-1 transition-all duration-500 ${entry.hp < entry.maxHp / 4 ? 'bg-red-600' : 'bg-green-600'}`} 
                style={{ width: `${(entry.hp / entry.maxHp) * 100}%` }}
                />

                <div className="flex items-center gap-3 relative z-10">
                    <div className="flex flex-col items-center justify-center w-8 h-8 bg-[#2b251e] border border-[#6d6355]">
                        <span className="text-[#ffff00] font-bold text-lg leading-none drop-shadow-[1px_1px_0_#000]">
                        {entry.initiative}
                        </span>
                    </div>
                    <div>
                        <div className="flex flex-col">
                            <span className={`font-bold drop-shadow-[1px_1px_0_#000] ${entry.isEnemy ? 'text-red-400' : 'text-white'}`}>
                                {displayName}
                            </span>
                            {/* DM Only Secret Name Display */}
                            {role === 'dm' && hasSecret && (
                                <span className="text-[10px] text-red-300 font-mono bg-black/40 px-1 rounded w-fit flex items-center gap-1">
                                    <EyeOff size={8} /> {entry.secretName}
                                </span>
                            )}
                        </div>
                        
                        <div className="text-xs text-[#ff981f] flex items-center gap-2">
                            <span>HP: <span className={entry.hp < entry.maxHp / 2 ? 'text-red-400' : 'text-green-400'}>{entry.hp}/{entry.maxHp}</span></span>
                            {!entry.isEnemy && entry.ac && (
                                <span className="text-blue-400">| AC: {entry.ac}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* DM Controls */}
                {role === 'dm' && (
                    <div className="flex gap-1 relative z-10">
                         {hasSecret && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleReveal(entry.id); }}
                                className="bg-[#2b251e] border border-blue-500 p-1.5 hover:bg-blue-900/50 transition-colors group/btn mr-2"
                                title="Reveal Identity"
                            >
                                <Eye size={14} className="text-blue-400" />
                            </button>
                        )}
                        <button 
                        onClick={(e) => handleQuickAction(e, entry.id, -1)}
                        className="bg-[#2b251e] border border-[#6d6355] p-1.5 hover:bg-red-900/50 hover:border-red-500 transition-colors group/btn"
                        title="Damage (-1)"
                        >
                        <Sword size={14} className="text-[#cccccc] group-hover/btn:text-red-400" />
                        </button>
                        <button 
                        onClick={(e) => handleQuickAction(e, entry.id, 1)}
                        className="bg-[#2b251e] border border-[#6d6355] p-1.5 hover:bg-green-900/50 hover:border-green-500 transition-colors group/btn"
                        title="Heal (+1)"
                        >
                        <Heart size={14} className="text-[#cccccc] group-hover/btn:text-green-400" />
                        </button>
                    </div>
                )}
            </div>
          );
        })}
      </div>

      {/* Edit/Add Modal Overlay */}
      {isEditing && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#2b251e] border-2 border-[#6d6355] p-3 w-full shadow-[0_0_15px_#000]">
                <h3 className="text-[#ffff00] font-bold mb-3 border-b border-[#5b5346] pb-1">
                    {editId ? t(lang, 'edit_creature') : t(lang, 'add_creature')}
                </h3>
                
                <div className="space-y-2">
                    <div>
                        <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'creature_name')}</label>
                        <input autoFocus value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" placeholder="Public Name" />
                    </div>
                    
                    {/* Secret Name Field */}
                    <div>
                        <label className="text-red-400 text-xs uppercase block flex items-center gap-1">
                             <EyeOff size={10} /> {t(lang, 'secret_name')}
                        </label>
                        <input value={secretName} onChange={e => setSecretName(e.target.value)} className="w-full bg-[#1a1510] text-red-200 border border-red-900 p-1 text-sm outline-none" placeholder="Hidden Identity (e.g. Lich)" />
                    </div>

                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'creature_init')}</label>
                            <input type="number" value={init} onChange={e => setInit(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                        </div>
                        <div className="flex-1">
                            <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'creature_hp')}</label>
                            <div className="flex items-center gap-1">
                                <input type="number" value={hp} onChange={e => setHp(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                                <span className="text-[#6d6355]">/</span>
                                <input type="number" value={maxHp} onChange={e => setMaxHp(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 py-1">
                         <input type="checkbox" checked={isEnemy} onChange={e => setIsEnemy(e.target.checked)} id="isEnemyCheck" className="accent-[#ff0000]" />
                         <label htmlFor="isEnemyCheck" className={`text-sm ${isEnemy ? 'text-red-400' : 'text-blue-400'}`}>{t(lang, 'is_enemy')}</label>
                    </div>

                    <div className="flex gap-2 mt-2 pt-2 border-t border-[#5b5346]">
                         {editId && (
                             <RetroButton onClick={handleDelete} variant="danger" className="px-2" title={t(lang, 'delete')}>
                                 <Trash2 size={16} />
                             </RetroButton>
                         )}
                         <div className="flex-1 flex gap-2 justify-end">
                            <RetroButton onClick={() => setIsEditing(false)} variant="danger" className="text-xs">
                                {t(lang, 'cancel')}
                            </RetroButton>
                            <RetroButton onClick={handleSave} className="text-xs">
                                {t(lang, 'save_changes')}
                            </RetroButton>
                         </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default InitiativeTracker;
