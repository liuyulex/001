<template>
  <div class="tower-panel">
    <div class="cost-badge"><span class="lbl">Gold</span><span class="val">{{ goldFmt }}</span></div>
    <div class="cards">
      <div
        class="card"
        :class="{ selected: selType === op.key, disabled: !canDeploy(op) }"
        v-for="op in operatorList"
        :key="op.key"
        @click="onCardClick(op)"
        @contextmenu.prevent="showDetail(op)"
      >
        <div class="avatar" :class="op.portraitClass"></div>
        <div class="info">
          <div class="name">{{ op.name }}</div>
          <div class="class-name">{{ op.class }}</div>
        </div>
        <div class="cost"><span class="lbl">cost</span><span class="val">{{ op.cost }}</span></div>
      </div>
    </div>

    <OperatorDetail v-if="detailOp" :op="detailOp" :hideSelect="true" @close="detailOp=null" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { OPERATORS } from '../game/constants.js'
import { formatGold } from '../game/helpers.js'
import OperatorDetail from './OperatorDetail.vue'

const props = defineProps({ gold: Number, selType: String })
const emit = defineEmits(['select'])
const detailOp = ref(null)

const operatorList = computed(() => {
  const squad = readSquad()
  const keys = squad.length > 0 ? squad : Object.keys(OPERATORS)
  return keys.map(key => OPERATORS[key]).filter(op => op?.unlocked)
})

function readSquad() {
  try {
    const squad = JSON.parse(localStorage.getItem('squad') || '[]')
    return Array.isArray(squad) ? squad : []
  } catch {
    return []
  }
}

function canDeploy(op) {
  return op.unlocked && props.gold >= op.cost
}

function onCardClick(op) {
  if (!canDeploy(op)) return
  emit('select', op.key)
}

function showDetail(op) {
  detailOp.value = op
}

const goldFmt = computed(() => formatGold(props.gold || 0))
</script>

<style scoped>
.tower-panel {
  width:100%; border-top:2px solid rgba(74,144,226,.4);
  padding:10px 15px 6px; flex-shrink:0;
  background:rgba(0,0,0,.6); overflow-x:auto; overflow-y:hidden; position:relative;
}
.cost-badge {
  position:absolute; top:4px; right:15px; display:flex; align-items:baseline; gap:4px;
  background:rgba(74,144,226,.15); padding:3px 10px; border-radius:6px;
  border:1px solid rgba(74,144,226,.3);
}
.lbl { font-size:.7em; color:#a0a0a0 }
.cost-badge .val { font-size:1em; color:#ffd700; font-weight:bold }
.cards { display:flex; gap:8px }

.card {
  background:linear-gradient(135deg,rgba(74,144,226,.15),rgba(144,85,230,.1));
  border:2px solid rgba(74,144,226,.3); border-radius:8px;
  padding:8px 12px 24px; cursor:pointer; transition:.2s;
  text-align:center; min-width:90px; flex-shrink:0; position:relative;
}
.card:hover:not(.disabled) { border-color:#4a90e2; transform:translateY(-2px); box-shadow:0 3px 12px rgba(74,144,226,.4) }
.card.selected { border-color:#ffd700; background:linear-gradient(135deg,rgba(255,215,0,.15),rgba(255,140,0,.1)) }
.card.disabled { opacity:.5; cursor:not-allowed; filter:grayscale(.6) }

.avatar {
  width:48px; height:48px; border-radius:50%; margin:0 auto 4px;
  background:linear-gradient(135deg,#3a3545,#2a2535); border:2px solid rgba(255,255,255,.15);
  display:flex; align-items:center; justify-content:center; font-size:.7em; color:rgba(255,255,255,.7);
}
.avatar.op-amiya::after { content:'阿米娅' }

.info { margin-bottom:2px }
.name { font-size:.8em; color:#e0e0e0; line-height:1.2 }
.class-name { font-size:.65em; color:#808080 }

.cost { position:absolute; bottom:3px; right:8px; display:flex; align-items:baseline; gap:3px }
.cost .val { font-size:.85em; color:#ffd700; font-weight:bold }
</style>
