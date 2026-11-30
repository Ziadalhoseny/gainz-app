<script setup lang="ts">
const left = ref(0); let t: any
function start(s = 90) { clearInterval(t); left.value = s; t = setInterval(() => { left.value--; if (left.value <= 0) clearInterval(t) }, 1000) }
onBeforeUnmount(() => clearInterval(t)); defineExpose({ start })
</script>
<template><div class="flex items-center gap-2 text-sm"><button class="btn-dark !py-1" @click="start()">Rest 90s</button><span v-if="left > 0" class="font-bold text-[#D41514]">{{ Math.floor(left / 60) }}:{{ String(left % 60).padStart(2, '0') }}</span></div></template>
