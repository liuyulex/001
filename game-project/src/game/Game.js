import { MAP_COLS, MAP_ROWS, TILE_SIZE, TOWER_TYPES } from './constants.js'
import { worldToGrid } from './helpers.js'
import { Tower } from './Tower.js'
import { GameMap } from './Map.js'
import { createEffectLayer } from './effects.js'
import { bindGameInput } from './input.js'
import { drawGameFrame } from './rendering.js'
import { createGameLoop } from './gameLoop.js'
import { advanceGame } from './gameSystems.js'
import {
  buildStateInfo,
  createSpawnQueue,
  resolveLevel
} from './gameState.js'

export class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.level = resolveLevel()

    this.width = MAP_COLS * TILE_SIZE
    this.height = MAP_ROWS * TILE_SIZE
    this.canvas.width = this.width
    this.canvas.height = this.height

    this.onStateChange = null
    this._unbindInput = null
    this._loop = createGameLoop({
      onFrame: dt => {
        this.update(dt)
        this.draw()
      }
    })

    this.resetState()
  }

  start() {
    if (!this._unbindInput) this._unbindInput = bindGameInput(this)
    this.draw()
    this.notify()
    this._loop.start()
  }

  destroy() {
    this._loop.stop()
    if (this._unbindInput) this._unbindInput()
    this._unbindInput = null
  }

  reset() {
    this._loop.stop()
    this.resetState()
    this.draw()
    this.notify()
    this._loop.start()
  }

  resetState() {
    const spawn = createSpawnQueue(this.level.schedule)

    this.gold = this.level.gold
    this.arkHp = this.level.hp
    this.kills = 0
    this.towers = []
    this.enemies = []
    this.effects = createEffectLayer()
    this.selType = null
    this.selTower = null
    this.hover = null
    this.state = 'playing'
    this.speed = 1
    this.total = spawn.total
    this.spawned = 0
    this.queue = spawn.queue
    this.spawnElapsed = 0
    this.map = new GameMap(this.level.waypoints)
  }

  click(x, y) {
    const grid = worldToGrid(x, y)
    if (this.selType) {
      this.place(grid.col, grid.row)
      return
    }

    const tower = this.towers.find(item => item.gridCol === grid.col && item.gridRow === grid.row)
    if (tower) {
      if (this.selTower) this.selTower.selected = false
      tower.selected = true
      this.selTower = tower
    } else {
      this.clearTowerSelection()
    }
    this.notify()
  }

  clearSelection() {
    this.selType = null
    this.clearTowerSelection()
    this.notify()
  }

  clearTowerSelection() {
    if (this.selTower) this.selTower.selected = false
    this.selTower = null
  }

  selectType(type) {
    const config = TOWER_TYPES[type]
    if (!config || !config.unlocked || this.gold < config.cost) return

    this.selType = this.selType === type ? null : type
    this.clearTowerSelection()
    this.notify()
  }

  place(col, row) {
    const config = TOWER_TYPES[this.selType]
    if (!config || !this.map.canPlace(col, row, this.towers) || this.gold < config.cost) return

    this.gold -= config.cost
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

  update(dt) {
    advanceGame(this, dt)
  }

  draw() {
    drawGameFrame(this)
  }

  gameOver() {
    this.state = 'gameover'
    this.notify()
  }

  victory() {
    this.state = 'gameover'
    this.notify()
  }

  notify() {
    if (this.onStateChange) this.onStateChange(this.stateInfo)
  }

  get stateInfo() {
    return buildStateInfo(this)
  }
}
