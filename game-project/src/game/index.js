/**
 * src/game/index.js — 游戏引擎统一导出
 *
 * 架构分层（从底层到顶层）：
 *
 *   ┌─────────────────────────────────────────┐
 *   │  Game.js (主执行类 / 入口)               │  ← 唯一有状态的对象
 *   ├─────────────────────────────────────────┤
 *   │  gameSystems.js  │  gameLoop.js         │  ← 系统编排层（调度子系统）
 *   │  input.js        │  gameState.js        │
 *   ├─────────────────────────────────────────┤
 *   │  combat.js  │ spawnSystem.js │ effects  │  ← 纯逻辑子系统（无状态函数）
 *   ├─────────────────────────────────────────┤
 *   │  rendering.js │ towerRenderer │ enemy.. │  ← 渲染子系统
 *   │  unitRenderer │ towerLayout              │
 *   ├─────────────────────────────────────────┤
 *   │  Tower.js │ Enemy.js │ Unit.js │ Map.js │  ← 实体类
 *   ├─────────────────────────────────────────┤
 *   │  constants.js │ helpers.js               │  ← 基础工具层
 *   └─────────────────────────────────────────┘
 *
 * 添加新功能的约定：
 *   1. 新子系统 → 新建文件，导出纯函数，在此注册导出
 *   2. 新实体   → 继承 Unit，在实体类区注册
 *   3. 新渲染器 → 在渲染子系统区注册，被 rendering.js 调用
 *   4. 新配置   → 加入 constants.js
 */

// ==================== 基础工具层 ====================
export {
  MAP_COLS, MAP_ROWS, TILE_SIZE, TILE, COLORS,
  OPERATORS, TOWER_TYPES, ENEMY_TYPES, LEVELS,
  BG_IMAGES, ASSISTANTS
} from './constants.js'

export {
  dist, angle, fmt, formatGold, uid,
  mousePos, worldToGrid, gridToWorld
} from './helpers.js'

// ==================== 实体类 ====================
export { Unit } from './Unit.js'
export { Tower } from './Tower.js'
export { Enemy } from './Enemy.js'
export { GameMap } from './Map.js'

// ==================== 纯逻辑子系统 ====================
export { findLeadTarget, rotationToTarget, applyOperatorAttack } from './combat.js'
export { flushSpawnQueue } from './spawnSystem.js'
export {
  createEffectLayer, emitAttackEffect,
  updateEffectLayer, drawEffectLayer
} from './effects.js'
export { getTowerAttackMount } from './towerLayout.js'

// ==================== 渲染子系统 ====================
export { drawGameFrame } from './rendering.js'
export { drawTower } from './towerRenderer.js'
export { drawEnemy } from './enemyRenderer.js'
export { drawHpBar } from './unitRenderer.js'

// ==================== 系统编排层 ====================
export { createGameLoop } from './gameLoop.js'
export { bindGameInput } from './input.js'
export { advanceGame, spawnEnemies, updateTowers, updateEnemies, collectRewards } from './gameSystems.js'
export {
  resolveLevel, createSpawnQueue,
  normalizeFrameDelta, hasClearedLevel, buildStateInfo
} from './gameState.js'

// ==================== 主执行类 ====================
export { Game } from './Game.js'
