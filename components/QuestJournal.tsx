import React, { useState } from 'react';
import { Quest, QuestStatus, Language } from '../types';
import RetroButton from './RetroButton';
import { ChevronLeft, Save } from 'lucide-react';
import { t } from '../utils/translations';

interface QuestJournalProps {
  quests: Quest[];
  onUpdateQuest: (quest: Quest) => void;
  lang: Language;
}

const QuestJournal: React.FC<QuestJournalProps> = ({ quests, onUpdateQuest, lang }) => {
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  
  // Edit State
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<QuestStatus>('not_started');

  const selectedQuest = quests.find(q => q.id === selectedQuestId);

  const getStatusColor = (status: QuestStatus) => {
    switch (status) {
      case 'not_started': return 'text-[#ff0000]'; // Red
      case 'in_progress': return 'text-[#ffff00]'; // Yellow
      case 'completed': return 'text-[#00ff00]';   // Green
      default: return 'text-white';
    }
  };

  const handleSelect = (quest: Quest) => {
    setSelectedQuestId(quest.id);
    setEditDescription(quest.description);
    setEditStatus(quest.status);
    setEditMode(false);
  };

  const handleSave = () => {
    if (selectedQuest) {
      onUpdateQuest({
        ...selectedQuest,
        description: editDescription,
        status: editStatus
      });
      setEditMode(false);
    }
  };

  if (selectedQuest) {
    return (
      <div className="flex flex-col h-full p-2">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#5b5346]">
          <RetroButton onClick={() => setSelectedQuestId(null)} className="px-1">
            <ChevronLeft size={16} />
          </RetroButton>
          <span className={`font-bold text-lg drop-shadow-[1px_1px_0_#000] ${getStatusColor(editMode ? editStatus : selectedQuest.status)}`}>
            {selectedQuest.title}
          </span>
        </div>

        {editMode ? (
          <div className="flex flex-col gap-4 h-full">
            <div className="flex flex-col gap-1">
              <label className="text-[#ff981f] text-xs uppercase">Status</label>
              <select 
                value={editStatus} 
                onChange={(e) => setEditStatus(e.target.value as QuestStatus)}
                className="bg-[#2b251e] text-[#ffff00] border border-[#6d6355] p-1 font-mono outline-none"
              >
                <option value="not_started">{t(lang, 'status_not_started')}</option>
                <option value="in_progress">{t(lang, 'status_in_progress')}</option>
                <option value="completed">{t(lang, 'status_completed')}</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[#ff981f] text-xs uppercase">{t(lang, 'dm_notes')}</label>
              <textarea 
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="flex-1 bg-[#1a1510] text-[#cccccc] border border-[#6d6355] p-2 font-mono text-sm resize-none outline-none"
              />
            </div>

            <RetroButton onClick={handleSave}>
              <div className="flex items-center gap-2">
                <Save size={14} /> {t(lang, 'save_changes')}
              </div>
            </RetroButton>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto mb-4">
              <p className="text-[#cccccc] whitespace-pre-wrap leading-relaxed">
                {selectedQuest.description}
              </p>
              <div className="mt-4 pt-4 border-t border-[#5b5346] text-xs text-[#6d6355]">
                {t(lang, 'location')}: {selectedQuest.location}
              </div>
            </div>
            <RetroButton onClick={() => setEditMode(true)}>{t(lang, 'edit_quest')}</RetroButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-2">
      <div className="text-[#ff981f] text-center mb-2 font-bold uppercase text-xs border-b border-[#5b5346] pb-1">
        {t(lang, 'quest_journal')}
      </div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {quests.map((quest) => (
          <div 
            key={quest.id}
            onClick={() => handleSelect(quest)}
            className="cursor-pointer hover:bg-[#2b251e] p-1 px-2 rounded group"
          >
            <span className={`${getStatusColor(quest.status)} drop-shadow-[1px_1px_0_#000] text-sm group-hover:underline decoration-white/30 underline-offset-2`}>
              {quest.title}
            </span>
          </div>
        ))}
        {quests.length === 0 && (
          <div className="text-center text-[#6d6355] mt-10 italic">{t(lang, 'no_quests')}</div>
        )}
      </div>
    </div>
  );
};

export default QuestJournal;