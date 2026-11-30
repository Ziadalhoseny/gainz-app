<script setup lang="ts">
const goal = ref('Build muscle'); const h = ref<number | null>(null); const w = ref<number | null>(null)
function done() { if (import.meta.client) localStorage.setItem('gainz_profile', JSON.stringify({ goal: goal.value, height: h.value, weight: w.value })); navigateTo('/') }
</script>
<template><h1 class="text-3xl font-bold">Welcome to GainZ</h1><p class="text-sm text-[#CDCBCA]">Three quick questions. You can skip them.</p>
<form class="card bg-black p-4 mt-4 max-w-sm space-y-3" @submit.prevent="done">
<label class="block text-sm">Goal<select v-model="goal" class="w-full bg-[#222] rounded px-3 py-2 mt-1"><option>Build muscle</option><option>Lose fat</option><option>Get stronger</option><option>Stay fit</option></select></label>
<label class="block text-sm">Height (cm)<input v-model.number="h" type="number" min="100" max="250" class="w-full bg-[#222] rounded px-3 py-2 mt-1"></label>
<label class="block text-sm">Weight (kg)<input v-model.number="w" type="number" min="30" max="300" class="w-full bg-[#222] rounded px-3 py-2 mt-1"></label>
<button class="btn-red w-full">Continue</button><button type="button" class="text-sm text-[#CDCBCA] w-full" @click="navigateTo('/')">Skip</button></form></template>
