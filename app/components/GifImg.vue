<script setup lang="ts">
// Loads the exercise GIF straight from the provider (browser caching only). One retry, then a quiet placeholder.
const props = defineProps<{ src: string; alt?: string; lazy?: boolean }>()
const tries = ref(0); const failed = ref(false)
const url = computed(() => tries.value ? `${props.src}${props.src.includes('?') ? '&' : '?'}r=${tries.value}` : props.src)
watch(() => props.src, () => { tries.value = 0; failed.value = false })
function onErr() { if (tries.value < 1) tries.value++; else failed.value = true }
</script>
<template>
  <div v-if="failed" class="w-full h-full min-h-[48px] grid place-items-center text-xs text-[#8d8d8d] bg-[#1d2027]" role="img" :aria-label="alt">GIF</div>
  <img v-else :src="url" :alt="alt" :loading="lazy ? 'lazy' : undefined" referrerpolicy="no-referrer" @error="onErr">
</template>
