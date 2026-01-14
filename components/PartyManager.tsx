
import React, { useState } from 'react';
import { PlayerCharacter, LootItem, Language, Role } from '../types';
import { Users, Coins, Plus, Trash2, Shield, Eye, Heart, Scroll } from 'lucide-react';
import RetroButton from './RetroButton';
import LootManager from './LootManager';
import { t } from '../utils/translations';

interface PartyManagerProps {
  roster: PlayerCharacter[];
  setRoster: React.Dispatch<React.SetStateAction<PlayerCharacter[]>>;
  loot: LootItem[];
  setLoot: React.Dispatch<React.SetStateAction<LootItem[]>>;
  lang: Language;
  role: Role;
}

const PartyManager: React.FC<PartyManagerProps> = ({ roster, setRoster, loot, setLoot, lang, role }) => {
  const [activeSubTab, setActiveSubTab] = useState<'heroes' | 'treasury'>('heroes');
  const [isAddingHero, setIsAddingHero] = useState(false);

  // New Hero State
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newHp, setNewHp] = useState(10);
  const [newAc, setNewAc] = useState(10);
  const [newPp, setNewPp] = useState(10);
  const [newNotes, setNewNotes] = useState('');

  const handleAddHero = () => {
    if (!newName.trim()) return;
    // Added missing conditions: [] to satisfy PlayerCharacter interface
    const newHero: PlayerCharacter = {
      id: Date.now().toString(),
      name: newName,
      classStr: newClass,
      hp: newHp,
      maxHp: newHp,
      mana: 0,
      maxMana: 0,
      ac: newAc,
      pp: newPp,
      notes: newNotes,
      conditions: []
    };
    setRoster(prev => [...prev, newHero]);
    setIsAddingHero(false);
    // Reset form
    setNewName('');
    setNewClass('');
    setNewHp(10);
    setNewAc(10);
    setNewPp(10);
    setNewNotes('');
  };

  const handleRemoveHero = (id: string) => {
    if (role !== 'dm') return; // Only DM can delete heroes
    setRoster(prev => prev.filter(h => h.id !== id));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Sub-tabs */}
      <div className="flex border-b border-[#5b5346] bg-[#2b251e]">
        <button 
          onClick={() => setActiveSubTab('heroes')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase ${activeSubTab === 'heroes' ? 'bg-[#3d352b] text-[#ffff00]' : 'text-[#6d6355]'}`}
        >
          <Users size={14} /> {t(lang, 'subtab_heroes')}
        </button>
        <button 
          onClick={() => setActiveSubTab('treasury')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase ${activeSubTab === 'treasury' ? 'bg-[#3d352b] text-[#ffff00]' : 'text-[#6d6355]'}`}
        >
          <Coins size={14} /> {t(lang, 'subtab_treasury')}
        </button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {activeSubTab === 'treasury' ? (
          <LootManager loot={loot} setLoot={setLoot} lang={lang} role={role} />
        ) : (
          /* HERO ROSTER VIEW */
          <div className="flex flex-col h-full p-2">
            <div className="flex justify-between items-center mb-2 px-1 border-b border-[#5b5346] pb-1">
               <span className="text-[#ff981f] text-xs uppercase font-bold">{t(lang, 'party_roster')}</span>
               {role === 'dm' && (
                  <RetroButton onClick={() => setIsAddingHero(true)} className="text-xs px-2" variant="icon">
                      <Plus size={14} />
                  </RetroButton>
               )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
               {roster.map(hero => (
                 <div key={hero.id} className="bg-[#2b251e]/50 border border-[#5b5346] p-2 flex flex-col group transition-colors hover:bg-[#3d352b]/50">
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                           <div className="flex items-center gap-2">
                             <span className="text-white font-bold drop-shadow-[1px_1px_0_#000]">{hero.name}</span>
                             <span className="text-[#6d6355] text-xs italic">{hero.classStr}</span>
                           </div>
                           
                           {/* DM Quick Stats Row */}
                           <div className="flex gap-3 mt-1 text-xs font-mono">
                              <div className="flex items-center gap-1 text-red-400" title="Max HP">
                                <Heart size={10} /> {hero.maxHp}
                              </div>
                              <div className="flex items-center gap-1 text-blue-400" title="Armor Class">
                                <Shield size={10} /> {t(lang, 'ac_short')}:{hero.ac}
                              </div>
                              <div className="flex items-center gap-1 text-purple-400" title="Passive Perception">
                                <Eye size={10} /> {t(lang, 'pp_short')}:{hero.pp}
                              </div>
                           </div>
                        </div>
                        {role === 'dm' && (
                            <button onClick={() => handleRemoveHero(hero.id)} className="text-[#6d6355] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                    
                    {/* Notes / Backstory Section (if present) */}
                    {hero.notes && (
                      <div className="mt-2 pt-1 border-t border-[#5b5346] text-[10px] text-[#cccccc] italic flex gap-1">
                         <Scroll size={12} className="text-[#ff981f] shrink-0 mt-0.5" />
                         <span className="whitespace-pre-wrap">{hero.notes}</span>
                      </div>
                    )}
                 </div>
               ))}
            </div>

            {/* ADD HERO MODAL */}
            {isAddingHero && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 p-4" onClick={(e) => e.stopPropagation()}>
                  <div className="bg-[#2b251e] border-2 border-[#6d6355] p-3 w-full shadow-[0_0_15px_#000]">
                      <h3 className="text-[#ffff00] font-bold mb-3 border-b border-[#5b5346] pb-1">{t(lang, 'add_hero')}</h3>
                      <div className="space-y-2">
                          <div>
                              <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'creature_name')}</label>
                              <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                          </div>
                          <div>
                              <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'hero_class')}</label>
                              <input value={newClass} onChange={e => setNewClass(e.target.value)} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" placeholder="e.g. Lvl 4 Wizard" />
                          </div>
                          <div className="flex gap-2">
                              <div className="flex-1">
                                  <label className="text-red-400 text-xs uppercase block">Max HP</label>
                                  <input type="number" value={newHp} onChange={e => setNewHp(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                              </div>
                              <div className="flex-1">
                                  <label className="text-blue-400 text-xs uppercase block">{t(lang, 'ac_short')}</label>
                                  <input type="number" value={newAc} onChange={e => setNewAc(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                              </div>
                              <div className="flex-1">
                                  <label className="text-purple-400 text-xs uppercase block">{t(lang, 'pp_short')}</label>
                                  <input type="number" value={newPp} onChange={e => setNewPp(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                              </div>
                          </div>
                          <div>
                             <label className="text-[#ff981f] text-xs uppercase block">Notes</label>
                             <textarea 
                                value={newNotes} 
                                onChange={e => setNewNotes(e.target.value)} 
                                className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none resize-none h-16"
                                placeholder="Backstory, quirks..." 
                             />
                          </div>

                          <div className="flex gap-2 mt-3">
                              <RetroButton onClick={() => setIsAddingHero(false)} variant="danger" className="flex-1 text-xs">
                                  {t(lang, 'cancel')}
                              </RetroButton>
                              <RetroButton onClick={handleAddHero} className="flex-1 text-xs">
                                  {t(lang, 'save_changes')}
                              </RetroButton>
                          </div>
                      </div>
                  </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PartyManager;
