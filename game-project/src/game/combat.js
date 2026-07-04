import { angle, dist } from './helpers.js'
import { getTowerAttackMount } from './towerLayout.js'

export function findLeadTarget(source, enemies) {
  let best = null
  let bestProgress = -1
  let bestDistance = Infinity

  for (const enemy of enemies) {
    if (!enemy.alive) continue

    const distance = dist(source.x, source.y, enemy.x, enemy.y)
    if (distance > source.range) continue

    const progress = enemy.pathIndex
    if (progress > bestProgress || (progress === bestProgress && distance < bestDistance)) {
      best = enemy
      bestProgress = progress
      bestDistance = distance
    }
  }

  return best
}

export function rotationToTarget(source, target) {
  return target ? angle(source.x, source.y, target.x, target.y) : source.rotation
}

export function applyOperatorAttack(source, target) {
  if (!target?.alive) return null

  const mount = getTowerAttackMount(source)
  target.takeDamage(source.damage)
  if (source.slowDuration > 0) {
    target.applySlow(source.slowEffect, source.slowDuration)
  }

  return {
    sourceId: source.id,
    sourceType: source.type,
    sourceX: mount.x,
    sourceY: mount.y,
    sourceRotation: mount.rotation,
    targetId: target.id,
    targetType: target.type,
    targetX: target.x,
    targetY: target.y,
    damage: source.damage,
    color: source.color
  }
}
