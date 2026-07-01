import { MAP_COLS, MAP_ROWS, TILE_SIZE, TOWER_TYPES, LEVELS } from './constants.js'
import { mousePos, worldToGrid, fmt } from './helpers.js'
import { Tower } from './Tower.js'
import { Enemy } from './Enemy.js'
import { GameMap } from './Map.js'

export class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    // 读取关卡参数
    const lid = +new URLSearchParams(location.search).get('level') || 1
    this.level = LEVELS.find(l => l.id === lid) || LEVELS[0]
    if (!this.level) throw new Error('Level not found: ' + lid)
    if (!this.level.waypoints || this.level.waypoints.length < 2) {
      this.level.waypoints = [{ col:0, row:1 }, { col:11, row:1 }]
    }

    const w = MAP_COLS * TILE_SIZE   // 960
    const h = MAP_ROWS * TILE_SIZE   // 640
    this.canvas.width = w
    this.canvas.height = h
    this._w = w
    this._h = h

    this.gold = this.level.gold
    this.arkHp = this.level.hp
    this.kills = 0
    this.towers = []
    this.enemies = []
    this.projectiles = []
    this.selType = null
    this.selTower = null
    this.hover = null
    this.state = 'playing'
    this.speed = 1
    this.total = 0
    this.spawned = 0
    this.queue = []
    this.lastSpawn = 0
    this.lastTS = 0

    this.map = new GameMap(this.level.waypoints)
    this.onStateChange = null
    this._running = false
  }

  start() {
    this.setupInput()

    // 填充出怪队列
    this.queue = []
    this.total = 0
    for (const e of this.level.schedule) {
      for (let i = 0; i < e.count; i++) {
        this.queue.push({ type: e.type, interval: e.interval })
        this.total++
      }
    }

    const now = performance.now()
    this.lastSpawn = now
    this.lastTS = now
    this._running = true

    // 立即绘制首帧
    this.draw()
    this.notify()

    // 启动循环
    this._raf = requestAnimationFrame(ts => this.loop(ts))
  }

  destroy() {
    this._running = false
    if (this._raf) cancelAnimationFrame(this._raf)
    this._raf = null
    if (this.canvas) {
      if (this._onMouseMove) this.canvas.removeEventListener('mousemove', this._onMouseMove)
      if (this._onClick)    this.canvas.removeEventListener('click',     this._onClick)
      if (this._onMouseLeave) this.canvas.removeEventListener('mouseleave', this._onMouseLeave)
    }
    if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown)
  }

  setupInput() {
    this._onMouseMove = e => {
      const p = mousePos(this.canvas, e)
      this.hover = worldToGrid(p.x, p.y)
      this.notify()
    }
    this._onClick = e => {
      const p = mousePos(this.canvas, e)
      this.click(p.x, p.y)
    }
    this._onMouseLeave = () => { this.hover = null; this.notify() }
    this._onKeyDown = e => {
      if (e.key === 'Escape') {
        this.selType = null
        if (this.selTower) { this.selTower.selected = false; this.selTower = null }
        this.notify()
      }
      if (e.key === ' ') { e.preventDefault(); this.togglePause() }
    }
    this.canvas.addEventListener('mousemove', this._onMouseMove)
    this.canvas.addEventListener('click',     this._onClick)
    this.canvas.addEventListener('mouseleave', this._onMouseLeave)
    document.addEventListener('keydown', this._onKeyDown)
  }

  click(x, y) {
    const g = worldToGrid(x, y)
    if (this.selType) { this.place(g.col, g.row); return }
    const t = this.towers.find(t => t.gridCol === g.col && t.gridRow === g.row)
    if (t) {
      if (this.selTower) this.selTower.selected = false
      t.selected = true
      this.selTower = t
    } else {
      if (this.selTower) this.selTower.selected = false
      this.selTower = null
    }
    this.notify()
  }

  selectType(type) {
    if (this.gold < TOWER_TYPES[type].cost) return
    this.selType = this.selType === type ? null : type
    if (this.selTower) { this.selTower.selected = false; this.selTower = null }
    this.notify()
  }

  place(col, row) {
    if (!this.map.canPlace(col, row, this.towers)) return
    const cost = TOWER_TYPES[this.selType].cost
    if (this.gold < cost) return
    this.gold -= cost
    this.towers.push(new Tower(col, row, this.selType))
    this.selType = null
    this.notify()
  }

  togglePause() {
    if (this.state === 'gameover') return
    this.state = this.state === 'paused' ? 'playing' : 'paused'
    this.notify()
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 3 : 1
    this.notify()
  }

  reset() {
    if (this._raf) cancelAnimationFrame(this._raf)
    this.gold = this.level.gold
    this.arkHp = this.level.hp
    this.kills = 0
    this.towers = []
    this.enemies = []
    this.projectiles = []
    this.selType = null
    this.selTower = null
    this.hover = null
    this.state = 'playing'
    this.total = 0
    this.spawned = 0
    this.queue = []
    this.map = new GameMap(this.level.waypoints)
    for (const e of this.level.schedule) {
      for (let i = 0; i < e.count; i++) {
        this.queue.push({ type: e.type, interval: e.interval })
        this.total++
      }
    }
    const now = performance.now()
    this.lastSpawn = now
    this.lastTS = now
    this._running = true
    this.draw()
    this.notify()
    this._raf = requestAnimationFrame(ts => this.loop(ts))
  }

  update(dt) {
    if (this.state !== 'playing') return
    if (!dt || dt < 0) dt = 16
    if (dt > 200) dt = 16
    const d = dt * this.speed
    this.spawn()
    for (const t of this.towers) t.update(d, this.enemies, this.projectiles)
    for (const e of this.enemies) {
      e.update(d)
      if (e.reachedEnd) {
        this.arkHp -= e.damage
        if (this.arkHp <= 0) { this.arkHp = 0; this.gameOver() }
      }
    }
    for (const p of this.projectiles) p.update(d, this.enemies)
    for (const e of this.enemies) {
      if (!e.alive && !e.reachedEnd && e.hp <= 0) {
        this.gold += e.reward
        this.kills++
      }
    }
    this.enemies = this.enemies.filter(e => e.alive)
    this.projectiles = this.projectiles.filter(p => p.alive)
    if (this.spawned >= this.total && this.queue.length === 0 && this.enemies.length === 0) {
      this.victory()
    }
    this.notify()
  }

  spawn() {
    const now = performance.now()
    if (this.queue.length > 0 && now - this.lastSpawn >= this.queue[0].interval) {
      const entry = this.queue.shift()
      if (this.map.path && this.map.path.length > 0) {
        this.enemies.push(new Enemy(this.map.path, entry.type))
        this.spawned++
      }
      this.lastSpawn = now
    }
  }

  draw() {
    const ctx = this.ctx
    if (!ctx) return
    ctx.clearRect(0, 0, this._w, this._h)
    this.map.draw(ctx)
    if (this.hover && this.selType) {
      const ok = this.map.canPlace(this.hover.col, this.hover.row, this.towers)
      const range = TOWER_TYPES[this.selType].range
      this.map.drawPreview(ctx, this.hover.col, this.hover.row, ok, range)
    }
    for (const t of this.towers) t.draw(ctx)
    for (const e of this.enemies) e.draw(ctx)
    for (const p of this.projectiles) p.draw(ctx)
  }

  gameOver() { this.state = 'gameover'; this.notify() }
  victory()    { this.state = 'gameover'; this.notify() }

  notify() {
    if (this.onStateChange) this.onStateChange(this.stateInfo)
  }

  get stateInfo() {
    const isOver = this.state === 'gameover'
    const isWin = isOver && this.arkHp > 0
    return {
      gold: this.gold,
      hp: this.arkHp,
      kills: this.kills,
      total: this.total,
      state: this.state,
      speed: this.speed,
      selType: this.selType,
      isPaused: this.state === 'paused',
      isOver,
      isWin,
      goldFmt: fmt(this.gold),
      overlay:
        this.state === 'paused'
          ? { title: 'Paused', msg: 'Click to resume', btn: 'Resume' }
          : isOver && isWin
          ? { title: '🏆 Victory!', msg: `Killed all ${this.total} enemies!`, btn: 'Play Again' }
          : isOver
          ? { title: 'Defeat!', msg: `Killed ${this.kills}/${this.total} enemies`, btn: 'Restart' }
          : null
    }
  }

  loop(ts) {
    if (!this._running) return
    const dt = ts - this.lastTS
    this.lastTS = ts
    this.update(dt)
    this.draw()
    this._raf = requestAnimationFrame(ts => this.loop(ts))
  }
}
