import { Unit } from './Unit.js'
import { TOWER_TYPES } from './constants.js'
import { gridToWorld } from './helpers.js'
import { applyOperatorAttack, findLeadTarget, rotationToTarget } from './combat.js'

export class Tower extends Unit {
  constructor(col, row, type) {
    const { x, y } = gridToWorld(col, row)
    const config = TOWER_TYPES[type]
    super(x, y, 100, 0, config.damage)

    Object.assign(this, {
      gridCol: col,
      gridRow: row,
      type,
      name: config.name,
      className: config.class,
      range: config.range,
      attackSpeed: config.attackSpeed,
      cost: config.cost,
      color: config.color,
      marker: config.marker || config.name?.[0] || 'A',
      slowEffect: config.slowEffect || 1,
      slowDuration: config.slowDuration || 0,
      cooldown: 0,
      target: null,
      selected: false,
      rotation: 0
    })
  }

  update(dt, enemies) {
    this.cooldown -= dt
    this.target = findLeadTarget(this, enemies)

    if (!this.target) return null

    this.rotation = rotationToTarget(this, this.target)
    if (this.cooldown > 0) return null

    this.cooldown = 1000 / this.attackSpeed
    return this.attack()
  }

  attack() {
    return applyOperatorAttack(this, this.target)
  }
}
