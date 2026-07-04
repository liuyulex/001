import { uid } from './helpers.js'

export class Unit {
  constructor(x, y, hp, speed, damage) {
    this.id = uid()
    Object.assign(this, { x, y, hp, maxHp:hp, speed, damage, alive:true })
  }
  takeDamage(n) { this.hp-=n; if(this.hp<=0){this.alive=false;this.hp=0} }
  get hpPct() { return this.hp/this.maxHp }
}
