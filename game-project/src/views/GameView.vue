<template>
  <div id="game-container">
    <!-- 错误提示 -->
    <div v-if="errMsg" class="error-screen">
      <div class="error-box">
        <h2>⚠️ 加载失败</h2>
        <p>{{ errMsg }}</p>
        <button class="btn btn-primary" @click="retry">重试</button>
        <button class="btn btn-secondary" @click="goHome">返回大厅</button>
      </div>
    </div>

    <template v-else>
      <header id="game-header">
        <div class="logo"></div>
        <div class="stats">
          <div class="stat-item"><span class="stat-label">❤️ HP</span><span>{{ info.hp }}</span></div>
          <div class="stat-item"><span class="stat-label">💀 Enemies</span><span>{{ info.kills }}/{{ info.total }}</span></div>
        </div>
        <div class="controls">
          <button class="btn btn-secondary" @click="togglePause">⏸ Pause</button>
          <button class="btn btn-secondary" @click="toggleSpeed">⏩ {{ info.speed }}x</button>
          <button class="btn btn-secondary" @click="goHome">🏠 Menu</button>
        </div>
      </header>

      <main id="game-main">
        <section id="canvas-section">
          <canvas ref="canvasRef" id="game-canvas" width="960" height="640"></canvas>
          <GameOverlay
            v-if="info.overlay"
            :overlay="info.overlay"
            :isOver="info.isOver"
            @resume="togglePause"
            @restart="resetGame"
            @go-home="goHome"
          />
        </section>
      </main>

      <TowerPanel :gold="info.gold" :selType="info.selType" @select="selectType" />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Game } from '../game/Game.js'
import TowerPanel from '../components/TowerPanel.vue'
import GameOverlay from '../components/GameOverlay.vue'

const router = useRouter()
const canvasRef = ref(null)
const game = ref(null)
const errMsg = ref('')
const info = reactive({ gold:0, hp:100, kills:0, total:0, state:'playing', speed:1, selType:null, goldFmt:'0', isOver:false, overlay:null })

function togglePause() { game.value?.togglePause() }
function toggleSpeed() { game.value?.toggleSpeed() }
function selectType(type) { game.value?.selectType(type) }
function resetGame() { try { game.value?.reset() } catch(e) { errMsg.value = '重置失败: ' + e.message } }
function goHome() { router.push('/') }
function retry() { errMsg.value = ''; initGame() }

function initGame() {
  const el = canvasRef.value
  if (!el) {
    errMsg.value = 'Canvas 元素未就绪'
    return
  }

  try {
    const g = new Game(el)
    g.onStateChange = s => {
      try {
        info.gold = s.gold ?? 0
        info.hp = s.hp ?? 100
        info.kills = s.kills ?? 0
        info.total = s.total ?? 0
        info.state = s.state || 'playing'
        info.speed = s.speed ?? 1
        info.selType = s.selType ?? null
        info.goldFmt = s.goldFmt || '0'
        info.isOver = !!s.isOver
        info.overlay = s.overlay || null
      } catch {}
    }
    game.value = g
    g.start()
  } catch (e) {
    errMsg.value = `游戏初始化失败: ${e.message}`
    console.error('[GameView] init error:', e)
  }
}

onMounted(() => { initGame() })

onUnmounted(() => {
  try { game.value?.destroy() } catch {}
  game.value = null
})
</script>

<style scoped>
#game-container {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  display: flex; flex-direction: column;
  z-index: 60; background: #0a0a1a;
}
#game-header {
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
  padding: 10px 24px; background: rgba(0,0,0,.75);
  border-bottom: 2px solid #4a90e2;
  box-shadow: 0 2px 10px rgba(74,144,226,.3);
  flex-shrink: 0;
}
.controls { display: flex; gap: 8px; justify-self: end }
.stats { display: flex; gap: 20px; justify-content: center }
.stat-item {
  display: flex; flex-direction: column; align-items: center;
  background: rgba(74,144,226,.15); padding: 6px 18px;
  border-radius: 8px; border: 1px solid rgba(74,144,226,.4); min-width: 85px;
}
.stat-label { font-size: .75em; color: #a0a0a0; margin-bottom: 2px }
.stat-item span:last-child { font-size: 1.2em; font-weight: bold; color: #ffd700 }
#game-main { display: flex; flex: 1; overflow: hidden; min-height: 0 }
#canvas-section {
  flex: 1; display: flex; justify-content: center; align-items: center;
  position: relative; overflow: hidden;
}
#game-canvas {
  display: block;
  background: #111;
  border: 2px solid rgba(74,144,226,.6);
  cursor: crosshair;
}
.btn {
  padding: 7px 14px; border: none; border-radius: 6px;
  cursor: pointer; font-size: .85em; font-weight: bold;
  font-family: inherit; white-space: nowrap;
}
.btn-secondary { background: rgba(74,144,226,.2); color: #e0e0e0; border: 1px solid rgba(74,144,226,.4) }
.btn-secondary:hover { background: rgba(74,144,226,.4) }

/* 错误屏幕 */
.error-screen {
  display: flex; align-items: center; justify-content: center;
  flex: 1; min-height: 100vh;
}
.error-box {
  text-align: center; background: rgba(26,26,46,.95);
  padding: 40px 60px; border-radius: 15px; border: 2px solid #4a90e2;
}
.error-box h2 { font-size: 1.6em; margin-bottom: 12px; color: #f87171 }
.error-box p { margin-bottom: 24px; color: #a0a0a0; font-size: .95em; max-width: 400px }
.btn-primary {
  background: linear-gradient(135deg,#4a90e2,#9055e6); color: #fff;
  padding: 10px 24px; border: none; border-radius: 8px;
  font-weight: bold; cursor: pointer; margin-right: 10px;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(74,144,226,.5) }
</style>
