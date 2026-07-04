// Map config
export const MAP_COLS = 12
export const MAP_ROWS = 8
export const TILE_SIZE = 80

export const TILE = {
  GRASS: 0,
  PATH: 1,
  TOWER_SLOT: 2,
  ARK: 3,
  SPAWN: 4,
  WALL: 5,
  WATER: 6,
  TREE: 7
}

export const COLORS = {
  GRASS_LIGHT: '#3d7a3d',
  GRASS: '#2e5e2e',
  GRASS_DARK: '#1f441f',
  PATH: '#8b7355',
  PATH_EDGE: '#6d5a42',
  PATH_CENTER: '#9b8765',
  WATER: '#1a5276',
  WATER_LIGHT: '#2980b9',
  SAND: '#c4a35a',
  ARK_BASE: '#4a90e2',
  SPAWN_RED: 'rgba(255,80,80,0.5)',
  SLOT_BORDER: 'rgba(74,222,128,0.5)',
  GRID_LINE: 'rgba(255,255,255,0.04)'
}

// Operator config. Add new playable operators here when you need them.
export const OPERATORS = {
  amiya: {
    key: 'amiya',
    name: '阿米娅',
    class: '术师',
    rarity: 5,
    unlocked: true,
    cost: 100,
    damage: 25,
    range: 130,
    attackSpeed: 1.2,
    color: '#4a90e2',
    marker: 'A',
    skill: '精神爆发',
    skillDesc: '预留技能描述位置。',
    portraitClass: 'op-amiya'
  }
}

export const TOWER_TYPES = OPERATORS

export const ENEMY_TYPES = {
  grunt: { name: '步兵', hp: 50, speed: 1.2, damage: 1, reward: 20, color: '#a0a0a0', size: 12 },
  fast: { name: '疾走', hp: 30, speed: 2.5, damage: 1, reward: 15, color: '#64d2ff', size: 10 },
  tank: { name: '重甲', hp: 200, speed: 0.6, damage: 3, reward: 50, color: '#8b4513', size: 18 },
  boss: { name: 'BOSS', hp: 800, speed: 0.4, damage: 10, reward: 300, color: '#9055e6', size: 28 }
}

export const LEVELS = [
  {
    id: 1,
    name: '翠绿平原',
    desc: '适合新手的简单路线。',
    gold: 500,
    hp: 100,
    bgColor: '#1a3a1a',
    waypoints: [
      { col: 0, row: 1 }, { col: 4, row: 1 }, { col: 4, row: 3 },
      { col: 2, row: 3 }, { col: 2, row: 5 }, { col: 7, row: 5 },
      { col: 7, row: 3 }, { col: 10, row: 3 }, { col: 10, row: 6 },
      { col: 11, row: 6 }
    ],
    schedule: [
      { type: 'grunt', count: 10, interval: 2000 },
      { type: 'grunt', count: 8, interval: 1500 },
      { type: 'fast', count: 5, interval: 2500 }
    ],
    slots: 1
  },
  {
    id: 2,
    name: '冰霜隘口',
    desc: '曲折的危险路线。',
    gold: 400,
    hp: 80,
    bgColor: '#1a2a3a',
    waypoints: [
      { col: 0, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 5 },
      { col: 6, row: 5 }, { col: 6, row: 1 }, { col: 8, row: 1 },
      { col: 8, row: 4 }, { col: 10, row: 4 }, { col: 10, row: 7 },
      { col: 11, row: 7 }
    ],
    schedule: [
      { type: 'grunt', count: 12, interval: 1800 },
      { type: 'fast', count: 10, interval: 2000 },
      { type: 'grunt', count: 8, interval: 1200 },
      { type: 'tank', count: 3, interval: 3500 }
    ],
    slots: 1
  },
  {
    id: 3,
    name: '暗黑堡垒',
    desc: '更复杂的重压路线。',
    gold: 600,
    hp: 120,
    bgColor: '#1a1a2a',
    waypoints: [
      { col: 0, row: 1 }, { col: 5, row: 1 }, { col: 5, row: 4 },
      { col: 1, row: 4 }, { col: 1, row: 6 }, { col: 8, row: 6 },
      { col: 8, row: 2 }, { col: 10, row: 2 }, { col: 10, row: 5 },
      { col: 11, row: 5 }
    ],
    schedule: [
      { type: 'grunt', count: 15, interval: 1500 },
      { type: 'tank', count: 6, interval: 3500 },
      { type: 'fast', count: 10, interval: 2000 },
      { type: 'boss', count: 2, interval: 6000 },
      { type: 'tank', count: 3, interval: 3000 }
    ],
    slots: 1
  }
]

export const BG_IMAGES = [
  { id: 'bg0', name: '默认背景', url: '' },
  { id: 'bg1', name: '蔚蓝星空', url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1280&h=720&fit=crop' },
  { id: 'bg2', name: '魔法森林', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1280&h=720&fit=crop' },
  { id: 'bg3', name: '山脉城堡', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1280&h=720&fit=crop' },
  { id: 'bg4', name: '暗夜城邦', url: 'https://images.unsplash.com/photo-1478860409698-8707f313ee8b?w=1280&h=720&fit=crop' },
  { id: 'bg5', name: '深渊海域', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1280&h=720&fit=crop' }
]

export const ASSISTANTS = [
  {
    id: 'amiya',
    name: '阿米娅',
    portraitUrl: '',
    greeting: '博士，今天也请多指教。'
  }
]
