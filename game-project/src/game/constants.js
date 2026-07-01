// ====== 地图配置 ======
export const MAP_COLS = 12
export const MAP_ROWS = 8
export const TILE_SIZE = 80
// Canvas 尺寸 = 12×80 × 8×80 = 960 × 640

// ====== 瓦片类型 ======
export const TILE = {
  GRASS: 0,       // 草地（可建塔）
  PATH: 1,        // 敌人路径
  TOWER_SLOT: 2,  // 推荐建塔位（靠近路径）
  ARK: 3,         // 方舟/终点
  SPAWN: 4,       // 敌人出生点
  WALL: 5,        // 不可通行墙壁
  WATER: 6,       // 水域装饰
  TREE: 7         // 树林装饰
}

// ====== 背景图配置（大厅设置页共享） ======
export const BG_IMAGES = [
  { id:'bg0', name:'默认渐变',  url:'' },
  { id:'bg1', name:'蔚蓝星空',  url:'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1280&h=720&fit=crop' },
  { id:'bg2', name:'魔法森林',  url:'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1280&h=720&fit=crop' },
  { id:'bg3', name:'山脉城堡',  url:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1280&h=720&fit=crop' },
  { id:'bg4', name:'暗夜城邦',  url:'https://images.unsplash.com/photo-1478860409698-8707f313ee8b?w=1280&h=720&fit=crop' },
  { id:'bg5', name:'深渊海域',  url:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1280&h=720&fit=crop' }
]

// ====== 助理配置 ======
export const ASSISTANTS = [
  { id:'a0', name:'博士',    emoji:'🧑‍🔬', greeting:'早上好，博士。' },
  { id:'a1', name:'阿米娅',  emoji:'🐰',   greeting:'博士，今天也要加油哦！' },
  { id:'a2', name:'凯尔希',  emoji:'🐍',   greeting:'博士，工作还没完成。' },
  { id:'a3', name:'陈',     emoji:'🐉',   greeting:'剑已磨好，随时待命。' },
  { id:'a4', name:'能天使',  emoji:'😇',   greeting:'Apple Pie 时间！' },
  { id:'a5', name:'德克萨斯', emoji:'🐺',   greeting:'...... 在。' }
]

// ====== 色彩方案 ======
export const COLORS = {
  GRASS_LIGHT: '#3d7a3d',
  GRASS:       '#2e5e2e',
  GRASS_DARK:  '#1f441f',
  PATH:        '#8B7355',
  PATH_EDGE:   '#6d5a42',
  PATH_CENTER: '#9B8765',
  WATER:       '#1a5276',
  WATER_LIGHT: '#2980b9',
  SAND:        '#c4a35a',
  ARK_BASE:    '#4a90e2',
  ARK_GLOW:    'rgba(74,144,226,0.3)',
  SPAWN_RED:   'rgba(255,80,80,0.5)',
  SLOT_BORDER: 'rgba(74,222,128,0.5)',
  SLOT_FILL:   'rgba(74,222,128,0.08)',
  GRID_LINE:   'rgba(255,255,255,0.04)'
}

// ====== 塔类型 ======
export const TOWER_TYPES = {
  basic:  { name:'箭塔',   desc: '基础攻击',       cost:100, damage:15, range:120, attackSpeed:1.0, color:'#4a90e2', projectileColor:'#4a90e2', projectileSpeed:8,  icon:'🗼' },
  cannon: { name:'炮塔',   desc: '范围溅射',       cost:200, damage:50, range:100, attackSpeed:0.5, splashRadius:50, color:'#ff6b6b', projectileColor:'#ff6b6b', projectileSpeed:5,  icon:'💣' },
  frost:  { name:'冰塔',   desc: '减速敌人',       cost:150, damage:8,  range:100, attackSpeed:1.5, slowEffect:0.5, slowDuration:2000, color:'#64d2ff', projectileColor:'#64d2ff', projectileSpeed:7,  icon:'❄️' },
  lightning:{ name:'雷塔', desc: '连锁闪电',       cost:300, damage:35, range:140, attackSpeed:0.8, chainCount:3, color:'#ffd700', projectileColor:'#ffd700', projectileSpeed:12, icon:'⚡' }
}

// ====== 敌人类型 ======
export const ENEMY_TYPES = {
  grunt: { name:'步兵',  hp:50,  speed:1.2, damage:1,  reward:20,  color:'#a0a0a0', size:12 },
  fast:  { name:'疾走',  hp:30,  speed:2.5, damage:1,  reward:15,  color:'#64d2ff', size:10 },
  tank:  { name:'重甲',  hp:200, speed:0.6, damage:3,  reward:50,  color:'#8b4513', size:18 },
  boss:  { name:'BOSS',  hp:800, speed:0.4, damage:10, reward:300, color:'#9055e6', size:28 }
}

// ====== 关卡配置（每个关卡有独立的敌人路线） ======
export const LEVELS = [
  {
    id: 1, name: '翠绿平原', desc: '适合新手的简单路线',
    gold: 500, hp: 100, bgColor: '#1a3a1a',
    // 敌人路线：从左上 → 右 → 下 → 左 → 下 → 右 → 右下
    waypoints: [
      {col:0, row:1},{col:4, row:1},{col:4, row:3},
      {col:2, row:3},{col:2, row:5},{col:7, row:5},
      {col:7, row:3},{col:10,row:3},{col:10,row:6},
      {col:11,row:6}
    ],
    schedule: [
      { type:'grunt', count:10, interval:2000 },
      { type:'grunt', count:8, interval:1500 },
      { type:'fast',  count:5, interval:2500 }
    ]
  },
  {
    id: 2, name: '冰霜隘口', desc: '蜿蜒曲折的险路',
    gold: 400, hp: 80, bgColor: '#1a2a3a',
    waypoints: [
      {col:0, row:2},{col:3, row:2},{col:3, row:5},
      {col:6, row:5},{col:6, row:1},{col:8, row:1},
      {col:8, row:4},{col:10,row:4},{col:10,row:7},
      {col:11,row:7}
    ],
    schedule: [
      { type:'grunt', count:12, interval:1800 },
      { type:'fast',  count:10, interval:2000 },
      { type:'grunt', count:8, interval:1200 },
      { type:'tank',  count:3, interval:3500 }
    ]
  },
  {
    id: 3, name: '暗黑堡垒', desc: '错综复杂的迷宫',
    gold: 600, hp: 120, bgColor: '#1a1a2a',
    waypoints: [
      {col:0, row:1},{col:5, row:1},{col:5, row:4},
      {col:1, row:4},{col:1, row:6},{col:8, row:6},
      {col:8, row:2},{col:10,row:2},{col:10,row:5},
      {col:11,row:5}
    ],
    schedule: [
      { type:'grunt', count:15, interval:1500 },
      { type:'tank',  count:6, interval:3500 },
      { type:'fast',  count:10, interval:2000 },
      { type:'boss',  count:2, interval:6000 },
      { type:'tank',  count:3, interval:3000 }
    ]
  }
]
