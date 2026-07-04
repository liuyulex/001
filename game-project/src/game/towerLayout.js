export function getTowerAttackMount(tower) {
  return {
    x: tower.x,
    y: tower.y,
    rotation: tower.rotation || 0
  }
}
