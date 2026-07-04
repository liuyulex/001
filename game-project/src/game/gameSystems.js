import { Enemy } from './Enemy.js'
import { emitAttackEffect, updateEffectLayer } from './effects.js'
import { flushSpawnQueue } from './spawnSystem.js'
import { hasClearedLevel, normalizeFrameDelta } from './gameState.js'

export function advanceGame(game, dt) {
  if (game.state !== 'playing') return

  const scaledDt = normalizeFrameDelta(dt) * game.speed
  game.spawnElapsed += scaledDt

  spawnEnemies(game)
  updateTowers(game, scaledDt)
  updateEnemies(game, scaledDt)
  game.effects = updateEffectLayer(game.effects, scaledDt)
  collectRewards(game)

  if (hasClearedLevel(game)) game.victory()
  game.notify()
}

export function spawnEnemies(game) {
  const result = flushSpawnQueue({
    queue: game.queue,
    path: game.map.path,
    enemies: game.enemies,
    elapsed: game.spawnElapsed,
    createEnemy: (path, type) => new Enemy(path, type)
  })

  game.spawnElapsed = result.elapsed
  game.spawned += result.spawned
}

export function updateTowers(game, dt) {
  for (const tower of game.towers) {
    const attackEvent = tower.update(dt, game.enemies)
    emitAttackEffect(game.effects, attackEvent)
  }
}

export function updateEnemies(game, dt) {
  for (const enemy of game.enemies) {
    enemy.update(dt)
    if (enemy.reachedEnd) {
      game.arkHp -= enemy.damage
      if (game.arkHp <= 0) {
        game.arkHp = 0
        game.gameOver()
      }
    }
  }
}

export function collectRewards(game) {
  for (const enemy of game.enemies) {
    if (!enemy.alive && !enemy.reachedEnd && enemy.hp <= 0) {
      game.gold += enemy.reward
      game.kills++
    }
  }
  game.enemies = game.enemies.filter(enemy => enemy.alive)
}
