import React, { useState } from 'react';
import { Language, MapPin, EchoProposal, GazetteIssue, Quest } from '../types';
import RetroButton from './RetroButton';
import GazetteView from './GazetteView';
import { t } from '../utils/translations';
import { Activity, Zap, Check, FileText } from 'lucide-react';

interface WorldEchoPanelProps {
  pins: MapPin[];
  onApplyEchoes: (updates: EchoProposal[], gazette: GazetteIssue) => void;
  lang: Language;
}

const WorldEchoPanel: React.FC<WorldEchoPanelProps> = ({ pins, onApplyEchoes, lang }) => {
  const [view, setView] = useState<'input' | 'gazette'>('input');
  const [sessionNote, setSessionNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [proposals, setProposals] = useState<EchoProposal[]>([]);
  const [generatedGazette, setGeneratedGazette] = useState<GazetteIssue | null>(null);

  // --- THE LOCAL "AI" LOGIC ---
  const analyzeSessionNotes = () => {
    if (!sessionNote.trim()) return;
    setIsProcessing(true);

    setTimeout(() => {
      const proposalsList: EchoProposal[] = [];
      const noteLower = sessionNote.toLowerCase();
      const articles: string[] = [];
      const rumors: string[] = [];
      let headline = "Nothing Happened";

      // 1. Detect Violence/Killing
      if (noteLower.includes('killed') || noteLower.includes('dead') || noteLower.includes('defeated') || noteLower.includes('mataram') || noteLower.includes('morto')) {
         
         if (noteLower.includes('dragon') || noteLower.includes('dragão')) {
            headline = lang === 'pt' ? "DRAGÃO DERROTADO!" : "DRAGON SLAIN!";
            articles.push(lang === 'pt' 
              ? "A antiga besta que aterrorizava a região caiu. Comerciantes celebram a reabertura das rotas comerciais."
              : "The ancient beast terrorizing the region has fallen. Merchants celebrate the reopening of trade routes.");
            
            // Effect: Lower danger in dungeons/mountains
            const dangerousPlace = pins.find(p => p.dangerLevel === 'high' || p.dangerLevel === 'deadly');
            if (dangerousPlace) {
              proposalsList.push({
                id: '1', 
                type: 'map_update', 
                targetId: dangerousPlace.id, 
                newValue: 'medium',
                description: lang === 'pt' 
                  ? `${dangerousPlace.title}: Nível de perigo caiu (Mortal -> Médio)` 
                  : `${dangerousPlace.title}: Danger level dropped (Deadly -> Medium)`,
                applied: false
              });
            }

            // Effect: Economy Boom
            const city = pins.find(p => p.type === 'city');
            if (city) {
              proposalsList.push({
                 id: '2', 
                 type: 'economy_shift', 
                 targetId: city.id, 
                 description: lang === 'pt' ? `Economia de ${city.title} em alta.` : `${city.title} economy booming.`,
                 applied: false
              });
              rumors.push(lang === 'pt' ? `Dizem que haverá um festival em ${city.title} esta semana.` : `They say there will be a festival in ${city.title} this week.`);
            }

            // Effect: Power Vacuum (New Threat)
            rumors.push(lang === 'pt' ? "Kobolds foram vistos fugindo para a floresta com ovos roubados." : "Kobolds seen fleeing to the forest with stolen eggs.");
            const forest = pins.find(p => p.type === 'forest');
            if (forest) {
               proposalsList.push({
                 id: '3', 
                 type: 'map_update', 
                 targetId: forest.id, 
                 newValue: 'high',
                 description: lang === 'pt' ? `${forest.title}: Perigo subiu (Refugiados Kobolds)` : `${forest.title}: Danger increased (Kobold Refugees)`,
                 applied: false
               });
            }
         }
         else if (noteLower.includes('king') || noteLower.includes('rei') || noteLower.includes('mayor') || noteLower.includes('prefeito')) {
            headline = lang === 'pt' ? "CAOS NA CORTE!" : "CHAOS AT COURT!";
            articles.push(lang === 'pt' ? "Líder local assassinado. Guarda da cidade está em alerta máximo." : "Local leader assassinated. City watch on high alert.");
            
            const city = pins.find(p => p.type === 'city');
            if (city) {
               proposalsList.push({
                 id: '4', 
                 type: 'map_update', 
                 targetId: city.id, 
                 newValue: 'high',
                 description: lang === 'pt' ? `${city.title}: Lei Marcial declarada` : `${city.title}: Martial Law declared`,
                 applied: false
               });
            }
         }
      }

      // 2. Detect Discovery/Loot
      if (noteLower.includes('found') || noteLower.includes('artifact') || noteLower.includes('encontraram') || noteLower.includes('artefato')) {
          const questTitle = lang === 'pt' ? "A Origem do Artefato" : "The Artifact's Origin";
          proposalsList.push({
            id: '5', 
            type: 'new_quest', 
            description: lang === 'pt' ? `Nova Quest: ${questTitle}` : `New Quest: ${questTitle}`,
            applied: false
          });
          rumors.push(lang === 'pt' ? "Magos da torre estão pagando bem por itens estranhos." : "Wizards at the tower are paying well for strange items.");
      }

      // Default Fallback
      if (proposalsList.length === 0) {
        headline = lang === 'pt' ? "DIAS TRANQUILOS" : "QUIET DAYS";
        articles.push(lang === 'pt' ? "Nada de extraordinário aconteceu, mas os ventos trazem presságios de mudança." : "Nothing extraordinary happened, but the winds bring omens of change.");
        rumors.push(lang === 'pt' ? "O preço do trigo subiu." : "The price of wheat has gone up.");
      }

      setProposals(proposalsList);
      setGeneratedGazette({
        id: Math.floor(Math.random() * 1000).toString(),
        title: lang === 'pt' ? "A Gazeta Semanal" : "The Weekly Gazette",
        headline,
        date: new Date().toLocaleDateString(),
        articles,
        rumors
      });

      setIsProcessing(false);
    }, 1500); // Simulate "Thinking" time
  };

  const handleApply = () => {
    if (generatedGazette) {
      onApplyEchoes(proposals, generatedGazette);
      setView('gazette');
    }
  };

  if (view === 'gazette') {
    return (
      <div className="flex flex-col h-full">
         <div className="flex justify-between bg-[#2b251e] p-2 border-b border-[#5b5346]">
            <RetroButton onClick={() => setView('input')} className="text-xs">
               ← {t(lang, 'echo_title')}
            </RetroButton>
            <span className="text-[#ffff00] text-xs font-bold uppercase">{t(lang, 'gazette_title')}</span>
         </div>
         <div className="flex-1 overflow-hidden">
            <GazetteView issue={generatedGazette} lang={lang} />
         </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-2">
      <div className="flex items-center gap-2 mb-2 border-b border-[#5b5346] pb-1">
        <Activity size={16} className="text-[#ffff00]" />
        <h2 className="text-[#ff981f] font-bold text-xs uppercase">{t(lang, 'echo_title')}</h2>
      </div>

      <div className="mb-4">
        <textarea
          value={sessionNote}
          onChange={(e) => setSessionNote(e.target.value)}
          placeholder={t(lang, 'echo_input_placeholder')}
          className="w-full h-24 bg-[#1a1510] text-[#cccccc] border border-[#6d6355] p-2 text-sm outline-none resize-none mb-2"
        />
        <RetroButton 
          onClick={analyzeSessionNotes} 
          disabled={isProcessing || !sessionNote.trim()}
          className="w-full"
        >
           {isProcessing ? (
             <span className="animate-pulse">{t(lang, 'consulting_runes')}</span>
           ) : (
             <div className="flex items-center justify-center gap-2">
               <Zap size={14} /> {t(lang, 'process_echoes')}
             </div>
           )}
        </RetroButton>
      </div>

      {/* Results Area */}
      {proposals.length > 0 && (
        <div className="flex-1 flex flex-col border border-[#6d6355] bg-[#2b251e]/50 p-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <h3 className="text-[#ffff00] text-xs font-bold uppercase mb-2 border-b border-[#5b5346] pb-1">
             {t(lang, 'echo_results')}
           </h3>
           <div className="flex-1 overflow-y-auto space-y-2 mb-2">
              {proposals.map((p) => (
                <div key={p.id} className="flex items-start gap-2 bg-[#1a1510] p-2 border-l-2 border-[#ff981f]">
                   <Check size={14} className="text-[#00ff00] mt-0.5" />
                   <div>
                     <span className="text-[#ff981f] text-[10px] uppercase font-bold block">{p.type.replace('_', ' ')}</span>
                     <span className="text-[#cccccc] text-xs">{p.description}</span>
                   </div>
                </div>
              ))}
           </div>
           
           <RetroButton onClick={handleApply} className="w-full">
              <div className="flex items-center justify-center gap-2">
                <FileText size={14} /> {t(lang, 'apply_changes')}
              </div>
           </RetroButton>
        </div>
      )}
    </div>
  );
};

export default WorldEchoPanel;