import React from 'react';
import { GazetteIssue, Language } from '../types';
import { t } from '../utils/translations';

interface GazetteViewProps {
  issue: GazetteIssue | null;
  lang: Language;
}

const GazetteView: React.FC<GazetteViewProps> = ({ issue, lang }) => {
  if (!issue) {
    return (
      <div className="flex items-center justify-center h-full text-[#6d6355] italic">
        {lang === 'pt' ? 'Nenhuma edição publicada ainda.' : 'No issues published yet.'}
      </div>
    );
  }

  return (
    <div className="h-full bg-[#dcd3b2] p-4 overflow-y-auto font-serif text-black relative shadow-inner">
      {/* Paper Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20" 
         style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/aged-paper.png")` }}>
      </div>

      {/* Header */}
      <div className="border-b-4 border-black pb-2 mb-4 text-center relative z-10">
        <h1 className="text-4xl font-bold uppercase tracking-widest">{t(lang, 'gazette_title')}</h1>
        <div className="flex justify-between text-xs font-bold mt-1 border-t border-black pt-1">
          <span>{t(lang, 'issue_no')}{issue.id}</span>
          <span>{issue.date}</span>
          <span>1 CP</span>
        </div>
      </div>

      {/* Main Headline */}
      <div className="mb-6 text-center relative z-10">
        <h2 className="text-3xl font-black uppercase leading-tight mb-2 font-sans">{issue.headline}</h2>
        <div className="w-full h-px bg-black mb-1"></div>
        <div className="w-full h-px bg-black mb-4"></div>
      </div>

      {/* Content Columns */}
      <div className="grid grid-cols-2 gap-4 relative z-10">
        {/* Left Column: Articles */}
        <div className="border-r border-black pr-4">
           <h3 className="font-bold border-b border-black mb-2 uppercase">{t(lang, 'articles_section')}</h3>
           {issue.articles.map((article, idx) => (
             <div key={idx} className="mb-4 text-sm text-justify leading-snug">
               <p className="first-letter:text-3xl first-letter:font-bold first-letter:float-left first-letter:mr-1">
                 {article}
               </p>
             </div>
           ))}
        </div>

        {/* Right Column: Rumors & Classifieds */}
        <div>
           <h3 className="font-bold border-b border-black mb-2 uppercase">{t(lang, 'rumors_section')}</h3>
           <ul className="list-disc list-inside text-sm space-y-2">
             {issue.rumors.map((rumor, idx) => (
               <li key={idx} className="italic text-[#4a4a4a]">"{rumor}"</li>
             ))}
           </ul>

           <div className="mt-8 border-2 border-black p-2 bg-[#b8aa82]/30">
              <h4 className="font-bold text-center text-xs uppercase mb-1">WANTED</h4>
              <p className="text-[10px] text-center">Adventurers needed for dangerous work. Inquire at the local tavern.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default GazetteView;