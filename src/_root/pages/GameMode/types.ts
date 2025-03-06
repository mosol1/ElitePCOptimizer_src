export interface Game {
  title: string;
  path: string;
  platform: string;
  image: string;
  genre: string[];
}
  
  export interface GameMode {
    id: string;
    name: string;
    description: string;
    settings: GameSetting[];
  }
  
  export interface GameSetting {
    id: string;
    name: string;
    type: 'toggle' | 'slider' | 'select';
    value: any;
    options?: string[];
    min?: number;
    max?: number;
    step?: number;
  }
  
  export interface SystemUsage {
    cpu: number;
    gpu: number;
    memory: number;
    fps: number;
  }