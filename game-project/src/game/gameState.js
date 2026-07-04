import { LEVELS } from './constants.js'
import { fmt } from './helpers.js'

const FALLBACK_WAYPOINTS = [{ col: 0, row: 1 }, { col: 11, row: 1 }]

export function resolveLevel(search = location.search) {
  const levelId = Number(new URLSearchParams(search).get('level')) || 1
  const level = LEVELS.find(item => item.id === levelId) || LEVELS[0]
  if (!level) throw new Error('Level not found: ' + levelId)

  return {
    ...level,
    waypoints: level.waypoints?.length >= 2 ? level.waypoints : FALLBACK_WAYPOINTS
  }
}

export function createSpawnQueue(schedule = []) {
  const queue = []
  for (const wave of schedule) {
    for (let i = 0; i < wave.count; i++) {
      queue.push({ type: wave.type, interval: wave.interval })
    }
  }
  return { queue, total: queue.length }
}

export function normalizeFrameDelta(dt) {
  if (!dt || dt < 0) return 16
  return dt > 200 ? 16 : dt
}

export function hasClearedLevel(game) {
  return game.spawned >= game.total && game.queue.length === 0 && game.enemies.length === 0
}

export function buildStateInfo(game) {
  const isOver = game.state === 'gameover'
  const isWin = isOver && game.arkHp > 0

  return {
    gold: game.gold,
    hp: game.arkHp,
    kills: game.kills,
    total: game.total,
    state: game.state,
    speed: game.speed,
    selType: game.selType,
    isPaused: game.state === 'paused',
    isOver,
    isWin,
    goldFmt: fmt(game.gold),
    overlay: getOverlay(game, isOver, isWin)
  }
}

function getOverlay(game, isOver, isWin) {
  if (game.state === 'paused') {
    return { title: 'Paused', msg: 'Click to resume', btn: 'Resume' }
  }
  if (isOver && isWin) {
    return { title: 'Victory!', msg: `Killed all ${game.total} enemies!`, btn: 'Play Again' }
  }
  if (isOver) {
    return { title: 'Defeat!', msg: `Killed ${game.kills}/${game.total} enemies`, btn: 'Restart' }
  }
  return null
}
