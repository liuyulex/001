<template>
  <!-- 关卡选择 -->
  <div v-if="!picking" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <span class="modal-title">选择作战关卡</span>
        <button class="modal-close" @click="$emit('close')">X</button>
      </div>
      <div class="level-grid">
        <div class="level-card" v-for="l in levels" :key="l.id" @click="startPick(l)">
          <div class="level-num">{{ l.id }}</div>
          <h2 class="level-name">{{ l.name }}</h2>
          <p class="level-desc">{{ l.desc }}</p>
          <div class="level-stats"><span>Gold {{ l.gold }}</span><span>HP {{ l.hp }}</span></div>
        </div>
      </div>
    </div>
  </div>

  <!-- 干员选择 -->
  <div v-else class="modal-overlay">
    <div class="modal-content pick-content">
      <div class="modal-header">
        <span class="modal-title">编队 - {{ pickedLevel.name }}</span>
        <button class="modal-close" @click="picking=false">X</button>
      </div>
      <p class="pick-hint">选择 {{ pickedLevel.slots }} 名干员出战（右键查看详情）</p>
      <div class="pick-grid">
        <div
          class="pick-card"
          :class="{ selected: selected.includes(op.key), locked: !op.unlocked }"
          v-for="op in operatorList" :key="op.key"
          @click="toggleOp(op)"
          @contextmenu.prevent="showOpDetail(op)"
        >
          <div class="pick-avatar" :class="op.portraitClass"></div>
          <div class="pick-name">{{ op.unlocked ? op.name : '???' }}</div>
          <div class="pick-class" v-if="op.unlocked">{{ op.class }}</div>
          <div class="check" v-if="selected.includes(op.key)">&#10003;</div>
        </div>
      </div>
      <div class="pick-actions">
        <span class="pick-count">{{ selected.length }}/{{ pickedLevel.slots }}</span>
        <button class="btn-go" :disabled="selected.length === 0" @click="goBattle">出击</button>
      </div>
    </div>

    <!-- 干员详情 -->
    <OperatorDetail v-if="detailTarget" :op="detailTarget" :selected="selected.includes(detailTarget.key)"
      @close="detailTarget=null" @select="toggleOp" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { OPERATORS } from '../game/constants.js'
import OperatorDetail from './OperatorDetail.vue'

defineProps({ levels: Array })
defineEmits(['close'])
const router = useRouter()

const picking = ref(false)
const pickedLevel = ref(null)
const selected = ref([])
const detailTarget = ref(null)

const operatorList = Object.values(OPERATORS)

function startPick(level) {
  pickedLevel.value = level
  selected.value = operatorList.filter(o => o.unlocked).map(o => o.key).slice(0, level.slots)
  picking.value = true
}

function toggleOp(op) {
  if (!op.unlocked) return
  const idx = selected.value.indexOf(op.key)
  if (idx >= 0) {
    selected.value.splice(idx, 1)
  } else if (selected.value.length < pickedLevel.value.slots) {
    selected.value.push(op.key)
  }
}

function showOpDetail(op) {
  detailTarget.value = op
}

function goBattle() {
  localStorage.setItem('squad', JSON.stringify(selected.value))
  router.push('/game?level=' + pickedLevel.value.id)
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

/* 干员选择 */
.pick-content { width: 520px }
.pick-hint { text-align:center; font-size:.85em; color:#a0a0a0; margin-bottom:16px }
.pick-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:18px }
.pick-card {
  background:rgba(0,0,0,.4); border:2px solid rgba(255,255,255,.1);
  border-radius:10px; padding:14px 8px; cursor:pointer; text-align:center;
  position:relative; transition:.2s;
}
.pick-card:hover:not(.locked) { border-color:rgba(255,215,0,.4); background:rgba(255,215,0,.05) }
.pick-card.selected { border-color:#ffd700; background:rgba(255,215,0,.1) }
.pick-card.locked { opacity:.4; cursor:not-allowed }
.pick-avatar { width:56px; height:56px; border-radius:50%; margin:0 auto 6px;
  background:linear-gradient(135deg,#3a3545,#2a2535); border:2px solid rgba(255,255,255,.15);
  display:flex; align-items:center; justify-content:center; font-size:.65em; color:rgba(255,255,255,.3);
}
.op-amiya .pick-avatar::after  { content:'阿米娅' }
.op-locked .pick-avatar::after { content:'???' }
.pick-name { font-size:.82em; color:#e0e0e0; font-weight:bold; margin-bottom:2px }
.pick-class { font-size:.7em; color:#808080 }
.check { position:absolute; top:6px; right:8px; color:#ffd700; font-size:1.2em; font-weight:bold }
.pick-actions { display:flex; align-items:center; justify-content:space-between; padding-top:10px; border-top:1px solid rgba(255,255,255,.1) }
.pick-count { font-size:.9em; color:#a0a0a0 }
.btn-go {
  padding:10px 36px; border:none; border-radius:8px;
  background:linear-gradient(135deg,#6366f1,#7c3aed);
  color:#fff; font-size:1em; font-weight:bold; cursor:pointer;
}
.btn-go:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 12px rgba(99,102,241,.4) }
.btn-go:disabled { opacity:.4; cursor:not-allowed }
</style>
