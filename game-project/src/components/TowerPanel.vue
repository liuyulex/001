<template>
  <div class="tower-panel">
    <div class="cost-badge"><span class="lbl">Gold</span><span class="val">{{ goldFmt }}</span></div>
    <div class="cards">
      <div
        class="card" :class="{ selected: selType === t.key }"
        :style="{ opacity: gold >= t.cost ? 1 : 0.5 }"
        v-for="(t,i) in types" :key="i" @click="$emit('select', t.key)"
      >
        <div class="icon">{{ t.icon }}</div>
        <div class="name">{{ t.name }}</div>
        <div class="cost"><span class="lbl">cost</span><span class="val">{{ t.cost }}</span></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { TOWER_TYPES } from '../game/constants.js'

const props = defineProps({ gold: Number, selType: String })
defineEmits(['select'])

const types = Object.entries(TOWER_TYPES).map(([k,v]) => ({ key:k, ...v }))
const goldFmt = computed(() => {
  const n = props.gold
  return n >= 1e6 ? (n/1e6).toFixed(1)+'M' : n >= 1e3 ? (n/1e3).toFixed(1)+'K' : n+''
})
</script>

<style scoped>
.tower-panel{width:100%;border-top:2px solid rgba(74,144,226,.4);padding:22px 15px 6px;flex-shrink:0;background:rgba(0,0,0,.6);overflow-x:auto;overflow-y:hidden;position:relative}
.cost-badge{position:absolute;top:4px;right:15px;display:flex;align-items:baseline;gap:4px;background:rgba(74,144,226,.15);padding:3px 10px;border-radius:6px;border:1px solid rgba(74,144,226,.3)}
.lbl{font-size:.7em;color:#a0a0a0}
.cost-badge .val{font-size:1em;color:#ffd700;font-weight:bold}
.cards{display:flex;gap:8px}
.card{background:linear-gradient(135deg,rgba(74,144,226,.15),rgba(144,85,230,.1));border:2px solid rgba(74,144,226,.3);border-radius:8px;padding:6px 12px 22px;cursor:pointer;transition:.2s;text-align:center;min-width:95px;flex-shrink:0;position:relative}
.card:hover{border-color:#4a90e2;transform:translateY(-2px);box-shadow:0 3px 12px rgba(74,144,226,.4)}
.card.selected{border-color:#ffd700;background:linear-gradient(135deg,rgba(255,215,0,.15),rgba(255,140,0,.1))}
.icon{font-size:1.4em;margin-bottom:2px}
.name{font-size:.75em;color:#e0e0e0;margin-bottom:1px}
.cost{position:absolute;bottom:3px;right:8px;display:flex;align-items:baseline;gap:3px}
.cost .val{font-size:.85em;color:#ffd700;font-weight:bold}
</style>
