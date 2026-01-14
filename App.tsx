
import React, { useState, useCallback, useEffect, useRef } from 'react';
import RetroPanel from './components/RetroPanel';
import ChatBox from './components/ChatBox';
import InitiativeTracker from './components/InitiativeTracker';
import QuestJournal from './components/QuestJournal';
import OracleBot from './components/OracleBot';
import MapAtlas from './components/MapAtlas';
import PartyManager from './components/PartyManager';
import LootManager from './components/LootManager';
import WorldEchoPanel from './components/WorldEchoPanel';
import AtmosphereLayer from './components/AtmosphereLayer';
import LoginScreen from './components/LoginScreen';
import RetroButton from './components/RetroButton';
import ConditionIcons, { CONDITION_DATA } from './components/ConditionIcons';
import { ChatMessage, InitiativeEntry, Quest, Language, MapPin, LootItem, PlayerCharacter, AIAction, ConditionId, EchoProposal, GazetteIssue, WeatherType, LightingType, Role, GameState, SyncMessage } from './types';
import { Map, Users, Globe, MapPin as MapPinIcon, Sparkles, Swords, Coins, Scroll, Layout, CloudRain, Moon, Sun, Cloud, LogOut, Heart, Zap, Eye, EyeOff, Shield } from 'lucide-react';
import { t } from './utils/translations';

const STORAGE_KEY = 'dmscape_codex_save';

const App = () => {
  const [isInGame, setIsInGame] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>('pt');
  const [role, setRole] = useState<Role>('dm');
  const [isLoaded, setIsLoaded] = useState(false);

  // Atmosphere
  const [weather, setWeather] = useState<WeatherType>('sunny');
  const [lighting, setLighting] = useState<LightingType>('day');

  // Fog of War
  const [fogOfWarEnabled, setFogOfWarEnabled] = useState(true);

  // Notifications for Dice Rolls
  const [notification, setNotification] = useState<{ text: string; type: string } | null>(null);

  // --- GAME STATE ---
  const [partyRoster, setPartyRoster] = useState<PlayerCharacter[]>([
    { id: 'p1', name: 'Grom', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Grom', classStr: 'Barbarian', hp: 45, maxHp: 50, mana: 0, maxMana: 0, ac: 16, pp: 10, conditions: [] },
    { id: 'p2', name: 'Elara', avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Elara', classStr: 'Mage', hp: 18, maxHp: 24, mana: 30, maxMana: 30, ac: 12, pp: 15, conditions: ['blessed'] },
  ]);
  const [initiativeList, setInitiativeList] = useState<InitiativeEntry[]>([]);
  const [lootList, setLootList] = useState<LootItem[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [pins, setPins] = useState<MapPin[]>([]);
  const [partyLocationId, setPartyLocationId] = useState<string | null>(null);
  const [globalMapBg, setGlobalMapBg] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const channelRef = useRef<BroadcastChannel | null>(null);

  // Persistence
  useEffect(() => {
    if (role === 'player') return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPartyRoster(parsed.partyRoster || partyRoster);
        setInitiativeList(parsed.initiativeList || []);
        setLootList(parsed.lootList || []);
        setQuests(parsed.quests || []);
        setPins(parsed.pins || []);
        setPartyLocationId(parsed.partyLocationId || null);
        setGlobalMapBg(parsed.globalMapBg);
        setFogOfWarEnabled(parsed.fogOfWarEnabled ?? true);
      } catch (e) { console.error(e); }
    }
    setIsLoaded(true);
  }, [role]);

  useEffect(() => {
    if (!isLoaded || role === 'player') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      partyRoster, initiativeList, lootList, quests, pins, partyLocationId, globalMapBg, fogOfWarEnabled
    }));
  }, [partyRoster, initiativeList, lootList, quests, pins, partyLocationId, globalMapBg, isLoaded, role, fogOfWarEnabled]);

  // Sync Logic
  const broadcastState = useCallback(() => {
    if (role !== 'dm' || !channelRef.current) return;
    channelRef.current.postMessage({
      type: 'UPDATE',
      payload: { partyRoster, initiativeList, lootList, quests, pins, partyLocationId, weather, lighting, globalMapBg, fogOfWarEnabled },
      timestamp: Date.now()
    } as SyncMessage);
  }, [role, partyRoster, initiativeList, lootList, quests, pins, partyLocationId, weather, lighting, globalMapBg, fogOfWarEnabled]);

  useEffect(() => {
    if (!isInGame || !roomCode) return;
    const channel = new BroadcastChannel(`dmscape_codex_${roomCode}`);
    channelRef.current = channel;
    channel.onmessage = (event) => {
      const msg = event.data as SyncMessage;
      const data = msg.payload;
      if (data.partyRoster) setPartyRoster(data.partyRoster);
      if (data.initiativeList) setInitiativeList(data.initiativeList);
      if (data.lootList) setLootList(data.lootList);
      if (data.quests) setQuests(data.quests);
      if (data.pins) setPins(data.pins);
      if (data.partyLocationId) setPartyLocationId(data.partyLocationId);
      if (data.weather) setWeather(data.weather);
      if (data.lighting) setLighting(data.lighting);
      if (data.globalMapBg) setGlobalMapBg(data.globalMapBg);
      if (data.fogOfWarEnabled !== undefined) setFogOfWarEnabled(data.fogOfWarEnabled);
      
      // Handle Dice Notifications
      if (data.notification) {
        setNotification(data.notification);
        setTimeout(() => setNotification(null), 3000);
      }
    };
    return () => channel.close();
  }, [isInGame, roomCode]);

  useEffect(() => { if (isLoaded && role === 'dm') broadcastState(); }, [broadcastState, isLoaded, role]);

  const addMessage = useCallback((text: string, type: ChatMessage['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg: ChatMessage = { id: Math.random().toString(36).substr(2, 9), text, type, timestamp };
    setMessages(prev => [...prev, msg]);
    
    if (type === 'roll' || type === 'crit' || type === 'fail') {
      const notify = { text, type };
      setNotification(notify);
      if (role === 'dm' && channelRef.current) {
        channelRef.current.postMessage({ type: 'UPDATE', payload: { notification: notify }, timestamp: Date.now() });
      }
      setTimeout(() => setNotification(null), 4000);
    }
  }, [role]);

  // Handle AI Actions from OracleBot or manual Spawner
  const handleAIAction = useCallback((action: AIAction) => {
    switch (action.type) {
      case 'ADD_CREATURE':
        const { name: creatureName, count } = action.payload;
        const newEntries: InitiativeEntry[] = [];
        for (let i = 0; i < (count || 1); i++) {
          newEntries.push({
            id: Math.random().toString(36).substr(2, 9),
            name: (count || 1) > 1 ? `${creatureName} ${i + 1}` : creatureName,
            initiative: Math.floor(Math.random() * 20) + 1,
            hp: 10,
            maxHp: 10,
            isEnemy: true,
            conditions: []
          });
        }
        setInitiativeList(prev => [...prev, ...newEntries].sort((a, b) => b.initiative - a.initiative));
        addMessage(`Adicionado ${count || 1}x ${creatureName} ao combate.`, 'system');
        break;
      case 'UPDATE_CHARACTER':
        const { characterId, hpChange, noteAppend } = action.payload;
        setPartyRoster(prev => prev.map(p => {
          if (p.id === characterId) {
            return {
              ...p,
              hp: Math.min(p.maxHp, Math.max(0, p.hp + (hpChange || 0))),
              notes: noteAppend ? (p.notes ? `${p.notes}\n${noteAppend}` : noteAppend) : p.notes
            };
          }
          return p;
        }));
        break;
      case 'APPLY_CONDITION':
        const { targetId, condition } = action.payload;
        setPartyRoster(prev => prev.map(p => p.id === targetId ? { ...p, conditions: [...new Set([...p.conditions, condition])] } : p));
        setInitiativeList(prev => prev.map(e => e.id === targetId ? { ...e, conditions: [...new Set([...e.conditions, condition])] } : e));
        addMessage(`Condição [${CONDITION_DATA[condition as ConditionId]?.label}] aplicada.`, 'system');
        break;
      case 'MODIFY_INVENTORY':
        if (action.payload.action === 'add') {
          const { item } = action.payload;
          setLootList(prev => [...prev, {
            id: Math.random().toString(36).substr(2, 9),
            name: item.name,
            quantity: 1,
            notes: item.notes || '',
            rarity: item.rarity || 'common'
          }]);
        } else if (action.payload.action === 'remove') {
          setLootList(prev => prev.filter(l => l.id !== action.payload.itemId));
        }
        break;
      default:
        console.warn('Unhandled AI Action:', action.type);
    }
  }, [addMessage]);

  const removeCondition = (charId: string, cond: ConditionId) => {
    if (role !== 'dm') return;
    setPartyRoster(prev => prev.map(p => p.id === charId ? { ...p, conditions: p.conditions.filter(c => c !== cond) } : p));
    setInitiativeList(prev => prev.map(e => e.id === charId ? { ...e, conditions: e.conditions.filter(c => c !== cond) } : e));
  };

  const handleRoll = (sides: number) => {
    const result = Math.floor(Math.random() * sides) + 1;
    let type: ChatMessage['type'] = 'roll';
    const name = role === 'dm' ? 'Mestre' : 'Jogador';
    let text = `${name} rolou D${sides}: ${result}`;
    if (sides === 20 && result === 20) { type = 'crit'; text = `${name} rolou 20 (Crítico!)`; }
    else if (sides === 20 && result === 1) { type = 'fail'; text = `${name} rolou 1 (Falha!)`; }
    addMessage(text, type);
  };

  const handleJoin = (selectedRole: Role, code: string) => {
    setRole(selectedRole);
    setRoomCode(code);
    setIsInGame(true);
    addMessage(`Conectado à Sala: ${code} como ${selectedRole.toUpperCase()}`, 'system');
  };

  // UI Components for "Códice do Mestre"
  const StatBar = ({ current, max, color, label, icon: Icon, glow }: any) => (
    <div className={`w-full mb-1 transition-all duration-300 ${glow ? 'scale-[1.02]' : ''}`}>
      <div className="flex justify-between items-center px-1 mb-0.5">
        <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-gray-400">
          <Icon size={10} /> {label}
        </div>
        <span className="text-[10px] font-bold text-white">{current}/{max}</span>
      </div>
      <div className={`h-3 bg-black/60 border border-[#5b5346] rounded-sm overflow-hidden ${glow ? 'border-yellow-400 shadow-[0_0_8px_rgba(255,255,0,0.5)]' : ''}`}>
        <div 
          className={`h-full ${color} transition-all duration-500`} 
          style={{ width: `${Math.max(0, Math.min(100, (current / max) * 100))}%` }}
        />
      </div>
    </div>
  );

  if (!isInGame) return <LoginScreen onJoin={handleJoin} lang={lang} setLang={setLang} />;

  const myHero = partyRoster[0];

  // Context awareness for AI based on current location
  const currentLocationPin = pins.find(p => p.id === partyLocationId);
  const aiLocationContext = currentLocationPin 
    ? `${currentLocationPin.title} (Type: ${currentLocationPin.type}, Danger: ${currentLocationPin.dangerLevel}, Description: ${currentLocationPin.description}, Secret: ${currentLocationPin.secret})`
    : 'Wilderness';

  return (
    <div className="h-screen w-full flex flex-col bg-[#1a1512] font-mono text-[#cccccc] overflow-hidden">
      <AtmosphereLayer weather={weather} lighting={lighting} />

      {/* Real-time Dice Notification Popup */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] animate-bounce">
          <div className={`px-6 py-2 border-2 border-[#ff981f] bg-[#2b251e] shadow-[0_0_20px_black] text-sm font-bold flex items-center gap-3
            ${notification.type === 'crit' ? 'text-green-400' : notification.type === 'fail' ? 'text-red-400' : 'text-[#ffff00]'}`}>
            <Layout size={16} /> {notification.text}
          </div>
        </div>
      )}

      {/* TOP COMPACT BAR */}
      <div className="h-10 bg-[#2b251e] border-b-2 border-[#5b5346] flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-4">
          <span className="text-[#ff981f] font-bold text-sm tracking-widest">CÓDICE DO MESTRE</span>
          <span className="text-[#6d6355] text-[10px] font-bold">SALA: {roomCode}</span>
        </div>
        <div className="flex items-center gap-3">
          {role === 'dm' && (
            <div className="flex gap-2 mr-4">
              <button onClick={() => setWeather(w => w === 'sunny' ? 'rain' : 'sunny')} className={weather === 'rain' ? 'text-blue-400' : 'text-[#6d6355]'}>
                <CloudRain size={16} />
              </button>
              <button onClick={() => setLighting(l => l === 'day' ? 'night' : 'day')} className={lighting === 'night' ? 'text-[#ffff00]' : 'text-[#6d6355]'}>
                <Moon size={16} />
              </button>
            </div>
          )}
          <button onClick={() => setIsInGame(false)} className="text-[#6d6355] hover:text-red-500 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* MAIN 3-COLUMN CONTENT */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT TOOLBAR (15-20%) */}
        <div className="w-[280px] bg-[#3d352b] border-r-4 border-[#2b251e] flex flex-col overflow-hidden">
          <RetroPanel className="h-full border-none" title={role === 'dm' ? "FERRAMENTAS" : "MEU PERSONAGEM"}>
            <div className="p-3 space-y-4">
              {role === 'player' ? (
                <>
                  <div className="bg-[#2b251e]/60 p-3 border border-[#5b5346] rounded flex gap-3">
                    <img src={myHero.avatar} className="w-12 h-12 bg-black border border-[#ff981f]" />
                    <div>
                      <h3 className="text-[#ffff00] font-bold text-sm">{myHero.name}</h3>
                      <p className="text-[10px] text-[#6d6355]">{myHero.classStr}</p>
                    </div>
                  </div>
                  <ConditionIcons conditions={myHero.conditions} />
                  <div className="space-y-1">
                    <StatBar 
                      label="Vida" icon={Heart} current={myHero.hp} max={myHero.maxHp} 
                      color={myHero.conditions.includes('poisoned') ? 'bg-green-600' : 'bg-red-600 shadow-[inset_0_0_5px_rgba(255,255,255,0.3)]'} 
                      glow={myHero.conditions.length > 0}
                    />
                    <StatBar label="Mana" icon={Zap} current={myHero.mana} max={myHero.maxMana} color="bg-blue-600 shadow-[inset_0_0_5px_rgba(255,255,255,0.3)]" />
                  </div>
                  <div className="flex gap-1">
                    <div className="flex-1 bg-black/40 border border-[#5b5346] p-2 rounded flex flex-col items-center">
                       <Shield size={14} className="text-gray-500 mb-1" />
                       <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">Defesa</span>
                       <span className="text-lg font-black text-white">{myHero.ac}</span>
                    </div>
                    <div className="flex-1 bg-black/40 border border-[#5b5346] p-2 rounded flex flex-col items-center">
                       <Sparkles size={14} className="text-gray-500 mb-1" />
                       <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">Passiva</span>
                       <span className="text-lg font-black text-white">{myHero.pp}</span>
                    </div>
                  </div>
                  <div className="border-t border-[#5b5346] pt-3">
                    <span className="text-[10px] font-bold text-[#ff981f] uppercase block mb-2 tracking-widest">Inventário</span>
                    <div className="grid grid-cols-4 gap-1">
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="aspect-square bg-[#2b251e]/50 border border-[#5b5346] rounded-sm flex items-center justify-center hover:bg-black/30 transition-colors cursor-pointer group">
                           {lootList[i] ? <Coins size={14} className="text-yellow-600 group-hover:scale-110 transition-transform" /> : <div className="w-1 h-1 bg-[#5b5346]/30 rounded-full" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <WorldEchoPanel pins={pins} onApplyEchoes={() => {}} lang={lang} />
                  
                  {/* Paleta de Condições para o DM */}
                  <div className="border-t border-[#5b5346] pt-3">
                    <span className="text-[10px] font-bold text-[#ff981f] uppercase block mb-2 tracking-widest">Paleta de Condições</span>
                    <div className="flex flex-wrap gap-1">
                      {(Object.keys(CONDITION_DATA) as ConditionId[]).map(cid => (
                        <button 
                          key={cid}
                          onClick={() => {
                            // Aplica ao primeiro jogador por padrão ou em quem estiver selecionado
                            handleAIAction({ type: 'APPLY_CONDITION', payload: { targetId: partyRoster[0]?.id, condition: cid } });
                          }}
                          className={`${CONDITION_DATA[cid].color} p-1 border border-white/20 rounded-sm hover:scale-110 transition-transform`}
                          title={`Aplicar ${CONDITION_DATA[cid].label}`}
                        >
                          {React.createElement(CONDITION_DATA[cid].icon, { size: 14, className: 'text-white' })}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#5b5346] pt-3">
                    <span className="text-[10px] font-bold text-[#ff981f] uppercase block mb-2 tracking-widest">Oracle AI</span>
                    <div className="h-64 border border-[#5b5346] rounded-sm overflow-hidden">
                      <OracleBot 
                        currentContextLocation={aiLocationContext} 
                        lang={lang} 
                        onAIAction={handleAIAction} 
                        partyRoster={partyRoster} 
                        lootList={lootList} 
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </RetroPanel>
        </div>

        {/* CENTER COLUMN: MAP (60-70%) */}
        <div className="flex-1 flex flex-col bg-[#dcd3b2] relative overflow-hidden">
          <MapAtlas 
            pins={pins} 
            partyLocationId={partyLocationId}
            onAddPin={(p) => setPins(prev => [...prev, p])}
            onUpdatePin={(u) => setPins(prev => prev.map(p => p.id === u.id ? u : p))}
            onSetPartyLocation={setPartyLocationId}
            partyRoster={partyRoster}
            globalBackgroundImage={globalMapBg}
            onSetGlobalBackground={setGlobalMapBg}
            lang={lang}
            role={role}
            fogOfWarEnabled={fogOfWarEnabled}
            onToggleFogOfWar={() => setFogOfWarEnabled(!fogOfWarEnabled)}
          />
          {/* Fog of War Simulation (DM only toggle if needed, or visual effect) */}
          {role === 'player' && (
            <div className={`absolute inset-0 pointer-events-none z-[5] transition-opacity duration-1000 ${fogOfWarEnabled ? 'opacity-30' : 'opacity-0'} bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] mix-blend-multiply`} />
          )}
        </div>

        {/* RIGHT COLUMN: PARTY & INFO (15-20%) */}
        <div className="w-[320px] bg-[#3d352b] border-l-4 border-[#2b251e] flex flex-col overflow-hidden">
          <RetroPanel className="flex-1 border-none" title="GRUPO">
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {partyRoster.map(char => (
                <div key={char.id} className="bg-[#2b251e]/40 border border-[#5b5346] p-2 flex flex-col gap-1 hover:bg-[#2b251e] transition-colors cursor-pointer group relative overflow-hidden">
                  {char.conditions.includes('poisoned') && <div className="absolute inset-0 bg-green-500/5 pointer-events-none animate-pulse" />}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black overflow-hidden border border-[#5b5346] group-hover:border-[#ff981f]">
                      <img src={char.avatar} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-[#ffff00] font-bold text-xs uppercase flex items-center justify-between">
                        {char.name}
                        {char.conditions.length > 0 && <span className="text-[8px] text-[#ff981f]">{char.conditions.length} Status</span>}
                      </h4>
                      <div className={`h-1.5 w-full bg-black/60 rounded-full mt-1 border border-[#5b5346] overflow-hidden`}>
                        <div className={`h-full ${char.conditions.includes('poisoned') ? 'bg-green-600' : 'bg-red-600'}`} style={{ width: `${(char.hp/char.maxHp)*100}%` }} />
                      </div>
                    </div>
                  </div>
                  <ConditionIcons conditions={char.conditions} onRemove={role === 'dm' ? (c) => removeCondition(char.id, c) : undefined} />
                </div>
              ))}
            </div>
          </RetroPanel>
          
          {/* INFERIOR DIREITO: LOG DE DADOS & CHAT */}
          <div className="h-[350px] bg-[#2b251e] border-t-4 border-[#3d352b] flex flex-col relative">
             <div className="absolute top-[-30px] right-4 z-40">
                <button 
                  onClick={() => handleRoll(20)}
                  className="w-16 h-16 bg-[#7c3aed] border-4 border-[#9f67ff] rounded-xl flex items-center justify-center shadow-[0_5px_0_#4c1d95] active:translate-y-1 active:shadow-none transition-all group"
                  title="Rolar d20"
                >
                  <Layout className="text-white group-hover:scale-110 transition-transform" size={32} />
                </button>
             </div>
             
             <div className="flex-1 overflow-hidden">
               <ChatBox messages={messages} onRoll={handleRoll} lang={lang} />
             </div>
             
             {/* OSRS CHAT STYLE OVERRIDE */}
             <style>{`
               .chat-osrs { color: #ffff00; text-shadow: 1px 1px 0 black; font-family: 'Courier New', monospace; }
               .chat-osrs b { color: white; }
             `}</style>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.15; }
        }
        @keyframes rain-fall {
          0% { background-position: 0 0; }
          100% { background-position: 10px 100vh; }
        }
        input:focus { border-color: #ff981f !important; outline: none; }
      `}</style>
    </div>
  );
};

export default App;
