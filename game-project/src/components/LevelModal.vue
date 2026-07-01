<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <span class="modal-title">选择作战关卡</span>
        <button class="modal-close" @click="$emit('close')">✕</button>
      </div>
      <div class="level-grid">
        <div class="level-card" v-for="l in levels" :key="l.id" @click="enter(l.id)">
          <div class="level-num">{{ l.id }}</div>
          <h2 class="level-name">{{ l.name }}</h2>
          <p class="level-desc">{{ l.desc }}</p>
          <div class="level-stats"><span>💰 {{ l.gold }}</span><span>❤️ {{ l.hp }}</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
defineProps({ levels: Array })
defineEmits(['close'])
const router = useRouter()

function enter(id) {
  console.log('[LevelModal] enter level:', id)
  router.push('/game?level=' + id)
}
</script>

<style scoped>
.modal-overlay{position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,.75);z-index:100;display:flex;align-items:center;justify-content:center}
.modal-content{background:linear-gradient(135deg,#1a1a2e,#2a2a3a);border:2px solid rgba(255,215,0,.4);padding:20px;min-width:600px;max-width:85vw;max-height:80vh;overflow-y:auto}
.modal-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;padding-bottom:10px;border-bottom:1px solid rgba(255,215,0,.3)}
.modal-title{font-size:1.3em;color:#ffd700;font-weight:bold}
.modal-close{background:transparent;border:none;color:#e0e0e0;font-size:1.2em;cursor:pointer;padding:4px 10px}
.level-grid{display:flex;flex-wrap:wrap;gap:15px;justify-content:center}
.level-card{background:linear-gradient(135deg,rgba(74,144,226,.12),rgba(144,85,230,.08));border:2px solid rgba(74,144,226,.3);border-radius:8px;padding:20px 16px;width:220px;cursor:pointer;transition:.25s;text-align:center}
.level-card:hover{border-color:#ffd700;transform:translateY(-4px);box-shadow:0 6px 25px rgba(255,215,0,.25)}
.level-num{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#4a90e2,#9055e6);color:#fff;font-size:1.1em;font-weight:bold;margin-bottom:10px}
.level-name{font-size:1.05em;color:#ffd700;margin-bottom:6px}
.level-desc{font-size:.8em;color:#a0a0a0;margin-bottom:12px;line-height:1.4}
.level-stats{display:flex;justify-content:center;gap:15px;font-size:.85em;color:#e0e0e0}
</style>
