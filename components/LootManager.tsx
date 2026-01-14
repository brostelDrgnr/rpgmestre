
import React, { useState } from 'react';
import { LootItem, Language, ItemRarity, Role } from '../types';
import { Coins, Plus, Trash2, Save, X, Eye, EyeOff } from 'lucide-react';
import RetroButton from './RetroButton';
import { t } from '../utils/translations';

interface LootManagerProps {
  loot: LootItem[];
  setLoot: React.Dispatch<React.SetStateAction<LootItem[]>>;
  lang: Language;
  role: Role;
}

const LootManager: React.FC<LootManagerProps> = ({ loot, setLoot, lang, role }) => {
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [newName, setNewName] = useState('');
  const [newSecretName, setNewSecretName] = useState(''); // Only visible to DM
  const [newQty, setNewQty] = useState(1);
  const [newNotes, setNewNotes] = useState('');
  const [newRarity, setNewRarity] = useState<ItemRarity>('common');

  const handleAdd = () => {
    if (!newName.trim()) return;
    const item: LootItem = {
      id: Date.now().toString(),
      name: newName,
      secretName: role === 'dm' ? newSecretName : undefined, // Players can't add secrets
      quantity: newQty,
      notes: newNotes,
      rarity: newRarity
    };
    setLoot(prev => [...prev, item]);
    setIsAdding(false);
    // Reset
    setNewName('');
    setNewSecretName('');
    setNewQty(1);
    setNewNotes('');
    setNewRarity('common');
  };

  const handleRemove = (id: string) => {
    setLoot(prev => prev.filter(item => item.id !== id));
  };

  const handleReveal = (id: string) => {
      setLoot(prev => prev.map(item => {
          if (item.id === id && item.secretName) {
              return { ...item, name: item.secretName, secretName: undefined }; // Consume the secret
          }
          return item;
      }));
  };

  const getRarityColor = (rarity: ItemRarity) => {
    switch (rarity) {
      case 'common': return 'border-[#6d6355] bg-[#2b251e]';
      case 'uncommon': return 'border-green-600 bg-green-900/30';
      case 'rare': return 'border-blue-500 bg-blue-900/30';
      case 'epic': return 'border-purple-500 bg-purple-900/30';
      case 'legendary': return 'border-[#ffff00] bg-yellow-900/30 shadow-[0_0_10px_#ffff00]';
    }
  };

  const getRarityText = (rarity: ItemRarity) => {
      switch (rarity) {
        case 'common': return 'text-[#cccccc]';
        case 'uncommon': return 'text-green-400';
        case 'rare': return 'text-blue-400';
        case 'epic': return 'text-purple-400';
        case 'legendary': return 'text-[#ffff00]';
      }
  }

  return (
    <div className="flex flex-col h-full p-2 relative">
      <div className="flex justify-between items-center mb-2 px-1 border-b border-[#5b5346] pb-1">
         <div className="flex items-center gap-2">
             <Coins size={16} className="text-[#ffff00]" />
             <span className="text-[#ff981f] text-xs uppercase font-bold">{t(lang, 'tab_loot')}</span>
         </div>
         <RetroButton onClick={() => setIsAdding(true)} className="text-xs px-2" variant="icon">
             <Plus size={14} />
         </RetroButton>
      </div>

      {/* VISUAL GRID INVENTORY */}
      <div className="flex-1 overflow-y-auto">
        {loot.length === 0 ? (
           <div className="text-center text-[#6d6355] mt-10 italic">{t(lang, 'inventory_empty')}</div>
        ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {loot.map(item => {
                    // Logic: If DM, show Secret Name in UI differently. If Player, show only Public Name.
                    const hasSecret = !!item.secretName;
                    const displayName = item.name;
                    
                    return (
                        <div 
                            key={item.id} 
                            className={`aspect-square border-2 ${getRarityColor(item.rarity)} p-1 relative group cursor-pointer hover:scale-105 transition-transform`}
                            title={hasSecret && role === 'dm' ? `Secret: ${item.secretName} | ${item.notes}` : (item.notes || item.name)}
                        >
                            {/* Quantity Badge */}
                            {item.quantity > 1 && (
                                <div className="absolute top-0 right-0 bg-black/80 text-white text-[10px] px-1 font-mono border border-[#6d6355]">
                                    {item.quantity}
                                </div>
                            )}

                            {/* Secret Indicator (DM Only) */}
                            {hasSecret && role === 'dm' && (
                                <div className="absolute top-0 left-0 bg-red-900/80 text-red-200 border border-red-500 rounded-br p-0.5">
                                    <EyeOff size={10} />
                                </div>
                            )}
                            
                            {/* Item Icon (Simulated with Text for now) */}
                            <div className="h-full flex flex-col items-center justify-center text-center overflow-hidden">
                                <span className={`text-[10px] font-bold leading-tight ${getRarityText(item.rarity)} drop-shadow-[1px_1px_0_#000]`}>
                                    {displayName}
                                </span>
                                {hasSecret && role === 'dm' && (
                                    <span className="text-[8px] text-red-400 font-mono mt-1 px-1 bg-black/50 rounded leading-none">
                                        ({item.secretName})
                                    </span>
                                )}
                            </div>

                            {/* DM Controls: Reveal & Delete */}
                            {role === 'dm' && (
                                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 pb-1">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleRemove(item.id); }} 
                                        className="text-red-400 hover:text-red-200"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                    {hasSecret && (
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleReveal(item.id); }} 
                                            className="text-blue-400 hover:text-blue-200"
                                            title={t(lang, 'reveal_secret')}
                                        >
                                            <Eye size={12} />
                                        </button>
                                    )}
                                </div>
                            )}
                            
                            {/* Player Delete (Only if they added it? For now let players delete anything freely in sync mode, or block it) */}
                            {role === 'player' && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleRemove(item.id); }} 
                                    className="absolute -top-1 -left-1 bg-red-900 border border-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X size={10} />
                                </button>
                            )}
                        </div>
                    );
                })}
                
                {/* Empty Slot Fillers to look like an inventory grid */}
                {[...Array(Math.max(0, 12 - loot.length))].map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square border border-[#3d352b] bg-[#1a1510]/50" />
                ))}
            </div>
        )}
      </div>

      {isAdding && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 p-4" onClick={(e) => e.stopPropagation()}>
              <div className="bg-[#2b251e] border-2 border-[#6d6355] p-3 w-full shadow-[0_0_15px_#000]">
                  <h3 className="text-[#ffff00] font-bold mb-3 border-b border-[#5b5346] pb-1">{t(lang, 'add_item')}</h3>
                  <div className="space-y-2">
                      <div>
                          <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'item_name')}</label>
                          <input 
                            autoFocus 
                            value={newName} 
                            onChange={e => setNewName(e.target.value)} 
                            className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" 
                            placeholder={role === 'dm' ? "Public Name (e.g. Heavy Book)" : "Item Name"}
                          />
                      </div>

                      {/* DM Secret Field */}
                      {role === 'dm' && (
                          <div>
                              <label className="text-red-400 text-xs uppercase block flex items-center gap-1">
                                  <EyeOff size={10} /> {t(lang, 'secret_name')}
                              </label>
                              <input 
                                value={newSecretName} 
                                onChange={e => setNewSecretName(e.target.value)} 
                                className="w-full bg-[#1a1510] text-red-200 border border-red-900 p-1 text-sm outline-none" 
                                placeholder="Hidden Name (e.g. Bomb)"
                              />
                          </div>
                      )}
                      
                      <div className="flex gap-2">
                           <div className="w-20">
                               <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'item_qty')}</label>
                               <input type="number" value={newQty} onChange={e => setNewQty(Number(e.target.value))} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                           </div>
                           <div className="flex-1">
                               <label className="text-[#ff981f] text-xs uppercase block">Rarity</label>
                               <select 
                                 value={newRarity} 
                                 onChange={e => setNewRarity(e.target.value as ItemRarity)}
                                 className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none"
                               >
                                   <option value="common">Common</option>
                                   <option value="uncommon">Uncommon</option>
                                   <option value="rare">Rare</option>
                                   <option value="epic">Epic</option>
                                   <option value="legendary">Legendary</option>
                               </select>
                           </div>
                      </div>
                      <div>
                           <label className="text-[#ff981f] text-xs uppercase block">{t(lang, 'item_notes')}</label>
                           <input value={newNotes} onChange={e => setNewNotes(e.target.value)} className="w-full bg-[#1a1510] text-white border border-[#6d6355] p-1 text-sm outline-none" />
                      </div>

                      <div className="flex gap-2 mt-2 pt-2 border-t border-[#5b5346]">
                          <RetroButton onClick={() => setIsAdding(false)} variant="danger" className="flex-1 text-xs">
                              {t(lang, 'cancel')}
                          </RetroButton>
                          <RetroButton onClick={handleAdd} className="flex-1 text-xs">
                              {t(lang, 'save_changes')}
                          </RetroButton>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default LootManager;
