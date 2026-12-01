<script setup lang="ts">
// Tap-to-edit numeric field: opens a centre-screen keypad popup (no +/- steppers).
const props = withDefaults(defineProps<{ modelValue: number | null; min?: number; max?: number; decimals?: boolean; placeholder?: string; label?: string; inputClass?: string }>(), { min: 0, max: 9999, decimals: false, placeholder: '—', label: '', inputClass: '' })
const emit = defineEmits<{ 'update:modelValue': [number | null] }>()
const open = ref(false); const entry = ref('')
const { $tr } = useNuxtApp() as any
function begin() { entry.value = ''; open.value = true }
function press(k: string) {
  if (k === 'back') { entry.value = entry.value.slice(0, -1); return }
  if (k === '.') { if (!props.decimals || entry.value.includes('.')) return; entry.value = entry.value === '' ? '0.' : entry.value + '.'; return }
  if (entry.value.replace('.', '').length >= 5) return
  entry.value += k
}
function done() {
  open.value = false
  if (entry.value === '') return // no input: keep the current value
  if (entry.value === '.') { emit('update:modelValue', null); return }
  let v = Number(entry.value)
  if (!Number.isFinite(v)) return
  if (!props.decimals) v = Math.round(v)
  v = Math.min(props.max, Math.max(props.min, v))
  emit('update:modelValue', v)
}
const keys = ['1','2','3','4','5','6','7','8','9','.','0','back']
defineExpose({ begin })
</script>
<template>
  <button type="button" :class="inputClass" :aria-label="label" @click="begin">{{ modelValue ?? placeholder }}</button>
  <Teleport to="body">
    <div v-if="open" class="numpad-overlay" @click.self="done">
      <div class="numpad-card" role="dialog" :aria-label="label">
        <div class="text-xs text-[#CDCBCA]/80">{{ label }}</div>
        <div class="numpad-display">{{ entry || (modelValue != null ? String(modelValue) : placeholder) }}</div>
        <div class="grid grid-cols-3 gap-2 mt-4" dir="ltr">
          <button v-for="k in keys" :key="k" type="button" class="numpad-key" :class="k === '.' && !decimals ? 'invisible' : ''" @click="press(k)">
            <svg v-if="k === 'back'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H9l-6.5-8L9 4z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>
            <template v-else>{{ k }}</template>
          </button>
        </div>
        <button type="button" class="btn-red w-full mt-4 !py-3" @click="done">{{ $tr('Done') }}</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.numpad-overlay{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:16px}
.numpad-card{width:100%;max-width:300px;background:#131111;border:1px solid #2a2222;border-radius:20px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.6)}
.numpad-display{margin-top:6px;min-height:44px;border-radius:12px;background:#21242c;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;color:#fff}
.numpad-key{height:52px;border-radius:12px;background:#21242c;font-size:20px;font-weight:700;color:#fff;display:grid;place-items:center;transition:filter .15s}
.numpad-key:active{filter:brightness(.75)}
</style>
