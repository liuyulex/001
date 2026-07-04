<template>
  <div class="od-overlay" @click.self="$emit('close')">
    <div class="od-card">
      <button class="od-close" @click="$emit('close')">X</button>

      <!-- 头像区 -->
      <div class="od-portrait" :class="op.portraitClass">
        <span class="od-name">{{ op.name }}</span>
      </div>

      <div class="od-info">
        <div class="od-tags">
          <span class="od-class">{{ op.class }}</span>
          <span class="od-star">{{ '★'.repeat(op.rarity) }}</span>
          <span class="od-cost">{{ op.cost }} Cost</span>
        </div>

        <div class="od-stats">
          <div class="od-stat"><span class="lbl">攻击</span><span class="val">{{ op.damage }}</span></div>
          <div class="od-stat"><span class="lbl">射程</span><span class="val">{{ op.range }}</span></div>
          <div class="od-stat"><span class="lbl">攻速</span><span class="val">{{ op.attackSpeed }}/s</span></div>
        </div>

        <div v-if="op.unlocked" class="od-skill">
          <div class="skill-name">{{ op.skill }}</div>
          <div class="skill-desc">{{ op.skillDesc }}</div>
        </div>
        <div v-else class="od-locked">未解锁</div>

        <div v-if="op.unlocked && !hideSelect" class="od-actions">
          <button class="btn-select" @click="$emit('select', op.key)">
            {{ selected ? '已编入' : '编入队伍' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ op: Object, selected: Boolean, hideSelect: Boolean })
defineEmits(['close', 'select'])
</script>

<style scoped>
.od-overlay {
  position:fixed; top:0; left:0; width:100vw; height:100vh;
  background:rgba(0,0,0,.8); z-index:200;
  display:flex; align-items:center; justify-content:center;
}
.od-card {
  background:linear-gradient(135deg,#1a1a2e,#2a2535);
  border:2px solid rgba(255,215,0,.3); border-radius:16px;
  width:320px; color:#e2e8f0; position:relative; overflow:hidden;
}
.od-close {
  position:absolute; top:10px; right:12px;
  background:transparent; border:none; color:#808080; font-size:1.2em;
  cursor:pointer; z-index:2;
}
.od-close:hover { color:#fff }

.od-portrait {
  height:200px; display:flex; align-items:flex-end; justify-content:center;
  padding-bottom:16px;
  background:linear-gradient(180deg,rgba(74,144,226,.2),rgba(0,0,0,.6));
}
/* 干员头像占位 */
.op-amiya .od-name::before { content:'术师'; display:block; font-size:.5em; color:rgba(255,255,255,.4); margin-bottom:4px }
.op-locked .od-name::before { content:'???'; display:block; font-size:.5em; color:rgba(255,255,255,.3); margin-bottom:4px }
.od-name { font-size:1.5em; font-weight:bold; color:#fff }

.od-info { padding:16px 20px 20px }
.od-tags { display:flex; align-items:center; gap:10px; margin-bottom:14px }
.od-class { font-size:.85em; background:rgba(74,144,226,.2); padding:3px 10px; border-radius:4px; color:#4a90e2 }
.od-star { color:#ffd700; font-size:.9em; letter-spacing:2px }
.od-cost { font-size:.8em; color:#808080; margin-left:auto }

.od-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:14px }
.od-stat { background:rgba(0,0,0,.3); padding:8px 6px; border-radius:6px; text-align:center }
.od-stat .lbl { display:block; font-size:.7em; color:#808080; margin-bottom:2px }
.od-stat .val { font-size:1em; font-weight:bold; color:#fff }

.od-skill { background:rgba(74,144,226,.1); border:1px solid rgba(74,144,226,.3); border-radius:8px; padding:10px 12px }
.skill-name { font-size:.9em; font-weight:bold; color:#4a90e2; margin-bottom:4px }
.skill-desc { font-size:.78em; color:#a0a0a0 }

.od-locked { text-align:center; padding:12px; color:#606060; font-size:.9em }

.od-actions { margin-top:14px; text-align:center }
.btn-select {
  padding:10px 28px; border:none; border-radius:8px;
  background:linear-gradient(135deg,#6366f1,#7c3aed);
  color:#fff; font-size:.95em; font-weight:bold; cursor:pointer;
}
.btn-select:hover { transform:translateY(-1px); box-shadow:0 4px 12px rgba(99,102,241,.4) }
</style>
