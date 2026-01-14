
import React, { useState, useRef, useEffect } from 'react';
import { OracleMessage, OraclePersona, Language, AIAction, PlayerCharacter, LootItem } from '../types';
import RetroButton from './RetroButton';
import { Send, User, Scroll, Skull, Sparkles, UserPlus } from 'lucide-react';
import { t } from '../utils/translations';
import { GoogleGenAI, Type } from "@google/genai";

interface OracleBotProps {
  currentContextLocation: string;
  lang: Language;
  onAIAction: (action: AIAction) => void;
  partyRoster: PlayerCharacter[];
  lootList: LootItem[];
}

const OracleBot: React.FC<OracleBotProps> = ({ currentContextLocation, lang, onAIAction, partyRoster, lootList }) => {
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<OracleMessage[]>([]);
  const [input, setInput] = useState('');
  const [persona, setPersona] = useState<OraclePersona>('mage');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{ id: '1', sender: 'bot', text: t(lang, 'oracle_welcome') }]);
    }
  }, [lang, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const processWithGemini = async (userText: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `
        You are a Dungeon Master's Assistant for a Tabletop RPG.
        Current Location: ${currentContextLocation}.
        Language: ${lang}.
        
        Your Goal: Interpret descriptions and apply consequences.
        Conditions available: blinded, charmed, deafened, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious, blessed.

        Game State:
        - Roster: ${JSON.stringify(partyRoster.map(p => ({ id: p.id, name: p.name, hp: p.hp, conditions: p.conditions })))}
        - Inventory: ${JSON.stringify(lootList.map(l => ({ id: l.id, name: l.name })))}

        Logic:
        - "A spider bites Grom" -> APPLY_CONDITION to Grom: poisoned.
        - "The wizard casts sleep" -> APPLY_CONDITION to targets: unconscious.
        - "A trap trips Elara" -> APPLY_CONDITION to Elara: prone.

        Return JSON with 'response' (text) and 'actions' (array of AIAction).
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    response: { type: Type.STRING },
                    actions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                type: { type: Type.STRING },
                                payload: { 
                                  type: Type.OBJECT, 
                                  properties: {
                                    action: { type: Type.STRING },
                                    itemId: { type: Type.STRING },
                                    characterId: { type: Type.STRING },
                                    targetId: { type: Type.STRING },
                                    condition: { type: Type.STRING },
                                    hpChange: { type: Type.NUMBER },
                                    noteAppend: { type: Type.STRING },
                                    item: {
                                      type: Type.OBJECT,
                                      properties: {
                                        name: { type: Type.STRING },
                                        rarity: { type: Type.STRING },
                                        notes: { type: Type.STRING }
                                      }
                                    }
                                  }
                                }
                            }
                        }
                    }
                }
            }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Oracle Error:", error);
      return { response: "Erro na conexão arcana.", actions: [] };
    }
  };

  const handleSend = async (text: string = input, type: 'chat' | 'name' | 'loot' | 'hook' | 'npc' = 'chat') => {
    if ((!text.trim() && type === 'chat') || isThinking) return;
    let userText = text;
    if (type !== 'chat') {
        const prompts = { name: 'Generate fantasy name', loot: 'Generate loot', hook: 'Generate plot hook', npc: 'Generate NPC stats' };
        userText = prompts[type];
    }
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: type === 'chat' ? text : `[${t(lang, `action_${type}` as any)}]` }]);
    setInput('');
    setIsThinking(true);
    const result = await processWithGemini(userText);
    setIsThinking(false);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'bot', text: result.response || "..." }]);
    if (result.actions) result.actions.forEach((a: AIAction) => onAIAction(a));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between bg-[#2b251e] p-1 mb-2 border-b border-[#5b5346]">
         {(['barbarian', 'mage', 'rogue'] as OraclePersona[]).map(p => (
           <button key={p} onClick={() => setPersona(p)} className={`flex-1 text-xs uppercase font-bold py-1 transition-colors ${persona === p ? 'text-[#ffff00] bg-[#5b5346]' : 'text-[#6d6355] hover:text-[#ff981f]'}`}>
             {persona === 'barbarian' ? 'Bárbaro' : persona === 'mage' ? 'Mago' : 'Ladino'}
           </button>
         ))}
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-3" ref={scrollRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[90%] p-2 text-sm border whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-[#3d352b] border-[#5b5346] text-[#cccccc]' : 'bg-[#1a1510] border-[#6d6355] text-[#ff981f]'}`}>
              {msg.sender === 'bot' && <div className="text-[10px] uppercase font-bold text-[#6d6355] mb-1">Oracle</div>}
              {msg.text}
            </div>
          </div>
        ))}
        {isThinking && <div className="bg-[#1a1510] border border-[#6d6355] p-2 text-[#ffff00] text-xs animate-pulse">Consultando Runas...</div>}
      </div>
      <div className="grid grid-cols-4 gap-1 px-1 my-2">
        <RetroButton disabled={isThinking} onClick={() => handleSend('', 'npc')} className="col-span-1 text-[10px] py-2 bg-[#ff981f] text-black"><User size={14} /></RetroButton>
        <RetroButton disabled={isThinking} onClick={() => handleSend('', 'name')} className="col-span-1 text-[10px] py-2">Nome</RetroButton>
        <RetroButton disabled={isThinking} onClick={() => handleSend('', 'loot')} className="col-span-1 text-[10px] py-2">Saque</RetroButton>
        <RetroButton disabled={isThinking} onClick={() => handleSend('', 'hook')} className="col-span-1 text-[10px] py-2">Gancho</RetroButton>
      </div>
      <div className="flex gap-1 p-1 border-t border-[#6d6355] bg-[#2b251e]">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Diga o que aconteceu..." disabled={isThinking} className="flex-1 bg-[#1a1510] text-white text-xs p-2 outline-none border border-[#5b5346]" />
        <RetroButton onClick={() => handleSend()} variant="icon" disabled={isThinking}><Send size={16} /></RetroButton>
      </div>
    </div>
  );
};

export default OracleBot;
