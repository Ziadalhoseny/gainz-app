<script setup lang="ts">
import { useFavs } from '~/stores/favs'
const props = defineProps<{ fav: { id: string; name: string; gifUrl: string; muscle?: string; equipment?: string }; pill?: boolean }>()
const favs = useFavs(); onMounted(() => { if (!favs.list.length) favs.load() })
const on = computed(() => favs.has(props.fav.id))
</script>
<template>
  <button v-if="pill" type="button" class="btn-dark inline-flex items-center gap-2 rounded-full border px-5 h-12 font-bold" :class="on ? '!bg-[#D41514] border-[#D41514]' : 'border-[#CDCBCA]/50'" :aria-pressed="on" :aria-label="$tr(on ? 'Remove favourite' : 'Add favourite')" @click.prevent.stop="favs.toggle(fav)">
    <svg width="18" height="18" viewBox="0 0 24 24" :fill="on ? '#fff' : 'none'" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9.5c0 6-8 11-8 11z"/></svg>{{ $tr('Favourite') }}
  </button>
  <button v-else type="button" class="w-11 h-11 grid place-items-center rounded-full transition hover:bg-[#D41514]/15 active:scale-90" :aria-pressed="on" :aria-label="$tr(on ? 'Remove favourite' : 'Add favourite')" @click.prevent.stop="favs.toggle(fav)">
    <svg width="22" height="22" viewBox="0 0 24 24" :fill="on ? '#D41514' : 'none'" :stroke="on ? '#D41514' : '#CDCBCA'" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9.5c0 6-8 11-8 11z"/></svg>
  </button>
</template>
