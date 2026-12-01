<script setup lang="ts">
// Global thin loading bar: visible whenever app data is loading (catalog, exercise details, sync).
const n = useState<number>('gz-loading', () => 0)
</script>
<template>
  <div v-if="n > 0" class="loading-bar" dir="ltr" aria-hidden="true"><i/></div>
</template>
<style scoped>
.loading-bar{position:fixed;top:0;left:0;right:0;height:3px;z-index:70;background:rgba(212,21,20,.18);overflow:hidden}
.loading-bar i{position:absolute;top:0;bottom:0;width:38%;border-radius:999px;background:#D41514;box-shadow:0 0 10px rgba(212,21,20,.8);animation:gzload 1s ease-in-out infinite}
@keyframes gzload{0%{left:-38%}100%{left:100%}}
</style>
