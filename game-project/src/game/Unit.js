import { uid } from './helpers.js'

export class Unit {
  constructor(x, y, hp, speed, damage) {
    this.id = uid()
    Object.assign(this, { x, y, hp, maxHp:hp, speed, damage, alive:true })
  }
  takeDamage(n) { this.hp-=n; if(this.hp<=0){this.alive=false;this.hp=0} }
  get hpPct() { return this.hp/this.maxHp }
  drawHpBar(ctx, w, h, yOff=-20) {
    if (this.hpPct>=1) return
    const x=this.x-w/2, y=this.y+yOff
    ctx.fillStyle='#333'; ctx.fillRect(x,y,w,4)
    ctx.fillStyle = this.hpPct<.3?'#f44336':this.hpPct<.6?'#ff9800':'#4caf50'
    ctx.fillRect(x,y,w*this.hpPct,4)
  }
}
