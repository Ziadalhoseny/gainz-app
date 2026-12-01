<script setup lang="ts">
// Password field with show/hide eye toggle (same look and RTL placement as sign-in).
withDefaults(defineProps<{ modelValue: string; placeholder?: string; autocomplete?: string; inputClass?: string }>(), { placeholder: '', autocomplete: '', inputClass: '' })
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const show = ref(false)
const { $tr } = useNuxtApp() as any
</script>
<template>
  <span class="relative block">
    <input :value="modelValue" :type="show ? 'text' : 'password'" :placeholder="placeholder" :autocomplete="autocomplete" :class="inputClass + ' pe-11'" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)">
    <button type="button" class="pw-eye" :aria-label="$tr(show ? 'Hide password' : 'Show password')" @click="show = !show">
      <svg v-if="!show" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
      <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>
    </button>
  </span>
</template>
<style scoped>
.pw-eye{position:absolute;top:50%;transform:translateY(-50%);inset-inline-end:12px;color:#CDCBCA;opacity:.75;transition:opacity .15s;padding:4px;display:grid;place-items:center}
.pw-eye:active{opacity:.4}
</style>
