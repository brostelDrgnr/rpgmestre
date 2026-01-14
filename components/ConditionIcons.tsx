
import React from 'react';
import { ConditionId } from '../types';
import { 
  EyeOff, HeartOff, VolumeX, Ghost, Link, 
  Activity, Sun, Moon, Zap, UserMinus, 
  ShieldAlert, Skull, ArrowDown, Ban, Crosshair 
} from 'lucide-react';

export const CONDITION_DATA: Record<ConditionId, { icon: any, color: string, label: string }> = {
  blinded: { icon: EyeOff, color: 'bg-gray-800', label: 'Cego' },
  charmed: { icon: Sun, color: 'bg-pink-900', label: 'Enfeitiçado' },
  deafened: { icon: VolumeX, color: 'bg-gray-700', label: 'Surdo' },
  frightened: { icon: Ghost, color: 'bg-purple-900', label: 'Amedrontado' },
  grappled: { icon: Link, color: 'bg-orange-900', label: 'Agarrado' },
  incapacitated: { icon: Activity, color: 'bg-red-900', label: 'Incapacitado' },
  invisible: { icon: Moon, color: 'bg-blue-900', label: 'Invisível' },
  paralyzed: { icon: Zap, color: 'bg-yellow-900', label: 'Paralisado' },
  petrified: { icon: ShieldAlert, color: 'bg-stone-700', label: 'Petrificado' },
  poisoned: { icon: Skull, color: 'bg-green-900', label: 'Envenenado' },
  prone: { icon: ArrowDown, color: 'bg-amber-900', label: 'Caído' },
  restrained: { icon: UserMinus, color: 'bg-orange-800', label: 'Imobilizado' },
  stunned: { icon: Ban, color: 'bg-yellow-700', label: 'Atordoado' },
  unconscious: { icon: HeartOff, color: 'bg-black', label: 'Inconsciente' },
  blessed: { icon: Crosshair, color: 'bg-blue-600', label: 'Abençoado' }
};

interface ConditionIconsProps {
  conditions: ConditionId[];
  size?: number;
  onRemove?: (id: ConditionId) => void;
}

const ConditionIcons: React.FC<ConditionIconsProps> = ({ conditions, size = 16, onRemove }) => {
  return (
    <div className="flex flex-wrap gap-1">
      {conditions.map(c => {
        const data = CONDITION_DATA[c];
        if (!data) return null;
        const Icon = data.icon;
        return (
          <div 
            key={c}
            onClick={(e) => { e.stopPropagation(); onRemove?.(c); }}
            title={data.label}
            className={`${data.color} p-0.5 border border-white/20 rounded-sm shadow-sm cursor-help hover:brightness-125 transition-all group relative`}
          >
            <Icon size={size} className="text-white" />
            {onRemove && (
              <div className="absolute -top-1 -right-1 bg-red-600 text-white text-[6px] rounded-full w-2 h-2 flex items-center justify-center opacity-0 group-hover:opacity-100">x</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ConditionIcons;
