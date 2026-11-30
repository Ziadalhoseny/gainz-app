<script setup lang="ts">
import { usePlan } from '~/stores/plan'
const plan=usePlan();let saved=JSON.stringify(plan.$state)
plan.$onAction(({name,after})=>{if(name==='save')after(()=>{saved=JSON.stringify(plan.$state)})})
const open=ref(false);let proceed:((v:boolean)=>void)|null=null
onBeforeRouteLeave((to)=>{if(['/plan','/plan-exercises'].includes(to.path)||JSON.stringify(plan.$state)===saved)return true;open.value=true;return new Promise<boolean>(resolve=>proceed=resolve)})
function decide(choice:'save'|'discard'|'stay') {if(choice==='save'){plan.save(false);saved=JSON.stringify(plan.$state)};if(choice==='discard'){try{plan.$patch(JSON.parse(saved))}catch{}};open.value=false;proceed?.(choice!=='stay');proceed=null}
function unload(e:BeforeUnloadEvent){if(JSON.stringify(plan.$state)!==saved){e.preventDefault();e.returnValue=''}}
onMounted(()=>window.addEventListener('beforeunload',unload));onBeforeUnmount(()=>window.removeEventListener('beforeunload',unload))
</script>
<template><div v-if="open" class="fixed inset-0 z-50 bg-black/70 grid place-items-center p-4"><div class="card bg-[#111] p-6 w-full max-w-md"><h2 class="text-xl font-bold">{{ $tr('Unsaved plan changes') }}</h2><p class="text-[#CDCBCA] mt-3">{{ $tr('Save a draft before leaving?') }}</p><div class="flex flex-wrap gap-3 mt-5"><button class="btn-red" @click="decide('save')">{{ $tr('Save draft') }}</button><button class="btn-dark" @click="decide('discard')">{{ $tr('Discard') }}</button><button class="btn-dark" @click="decide('stay')">{{ $tr('Stay') }}</button></div></div></div></template>
