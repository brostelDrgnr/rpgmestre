
export type TabId = 'initiative' | 'quests' | 'map' | 'party' | 'world';

export type Language = 'en' | 'pt';
export type Role = 'dm' | 'player'; 

export type WeatherType = 'sunny' | 'rain';
export type LightingType = 'day' | 'night';

export interface ChatMessage {
  id: string;
  text: string;
  type: 'system' | 'roll' | 'crit' | 'fail' | 'loot' | 'info' | 'oracle';
  timestamp: string;
}

/**
 * Oracle related message and persona types
 */
export interface OracleMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export type OraclePersona = 'barbarian' | 'mage' | 'rogue';

export type ConditionId = 
  | 'blinded' | 'charmed' | 'deafened' | 'frightened' | 'grappled' 
  | 'incapacitated' | 'invisible' | 'paralyzed' | 'petrified' 
  | 'poisoned' | 'prone' | 'restrained' | 'stunned' | 'unconscious' | 'blessed';

export interface PlayerCharacter {
  id: string;
  name: string;
  avatar?: string;
  classStr: string; 
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  ac: number; 
  pp: number; 
  notes?: string; 
  conditions: ConditionId[];
}

export interface InitiativeEntry {
  id: string;
  name: string;
  secretName?: string;
  initiative: number;
  hp: number;
  maxHp: number;
  ac?: number; 
  isEnemy: boolean;
  conditions: ConditionId[];
}

export interface MapEntity {
  id: string;
  type: 'hero' | 'enemy';
  x: number; 
  y: number; 
  floor: number; // 0 = Ground, 1 = 1st floor, etc.
  name: string;
  rosterId?: string; 
  hp?: number;
  maxHp?: number;
}

export interface LocalMapData {
  backgrounds: Record<number, string>; // Mapeia andar -> URL da imagem
  entities: MapEntity[];
}

export interface MapPin {
  id: string;
  x: number; 
  y: number; 
  type: 'city' | 'dungeon' | 'forest' | 'poi';
  title: string;
  description: string; 
  secret: string; 
  dangerLevel: 'low' | 'medium' | 'high' | 'deadly';
  localMap?: LocalMapData;
  revealed?: boolean;
}

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface LootItem {
  id: string;
  name: string; 
  secretName?: string; 
  quantity: number;
  notes: string;
  rarity: ItemRarity; 
}

export interface AIAction {
  type: 'ADD_CREATURE' | 'ADD_QUEST' | 'UPDATE_CHARACTER' | 'MODIFY_INVENTORY' | 'APPLY_CONDITION' | 'CHANGE_FLOOR' | 'NONE';
  payload?: any;
}

/**
 * Enhanced EchoProposal with missing optional fields for targeted updates
 */
export interface EchoProposal {
  id: string;
  type: string;
  description: string;
  applied: boolean;
  targetId?: string;
  newValue?: any;
}

export interface GazetteIssue {
  id: string;
  title: string;
  headline: string;
  date: string;
  articles: string[];
  rumors: string[];
}

/**
 * Quest and Status definitions
 */
export type QuestStatus = 'not_started' | 'in_progress' | 'completed';

export interface Quest {
  id: string;
  title: string;
  description: string;
  status: QuestStatus;
  location?: string;
}

/**
 * GameState updated with notification support for real-time dice rolls
 */
export interface GameState {
  partyRoster: PlayerCharacter[];
  initiativeList: InitiativeEntry[];
  lootList: LootItem[];
  quests: Quest[];
  pins: MapPin[];
  partyLocationId: string | null;
  weather: WeatherType;
  lighting: LightingType;
  globalMapBg?: string;
  fogOfWarEnabled: boolean;
  fogGrid: boolean[][];
  activeFloor: number; // Sincroniza qual andar todos estão vendo
  notification?: { text: string; type: string } | null;
}

export interface SyncMessage {
  type: 'FULL_SYNC' | 'UPDATE';
  payload: Partial<GameState>;
  timestamp: number;
}
