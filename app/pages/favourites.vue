<script setup lang="ts">
import { useFavs } from '~/stores/favs'
const favs = useFavs(); onMounted(() => favs.load())
const lab = (m?: string) => m ? m.charAt(0).toUpperCase() + m.slice(1) : ''
</script>
<template>
  <div class="page-head md:flex md:items-end md:justify-between max-md:-mt-4">
    <div>
      <NuxtLink to="/muscles" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60">‹ {{ $tr('Muscles') }}</NuxtLink>
      <h1 class="text-3xl md:text-4xl font-extrabold mt-2 md:mt-0">{{ $tr('Favourites') }}</h1><p v-if="favs.list.length" class="md:hidden text-sm text-[#CDCBCA]/80 mt-2">{{ favs.list.length }} {{ $tr(favs.list.length === 1 ? 'exercise' : 'exercises') }}</p>
    </div>
    <p v-if="favs.list.length" class="max-md:hidden text-sm text-[#CDCBCA]/80 mt-1">{{ favs.list.length }} {{ $tr(favs.list.length === 1 ? 'exercise' : 'exercises') }}</p>
  </div>
  <p v-if="!favs.list.length" class="mt-4 text-[#CDCBCA]">{{ $tr('No favourites yet. Tap the heart on any exercise and it shows up here.') }}</p>
  <div class="mt-4 space-y-3 md:space-y-0 md:grid md:grid-cols-4 gap-3">
    <NuxtLink v-for="f in favs.list" :key="f.id" :to="`/exercise/${f.id}`" class="card bg-[#121212] p-2.5 md:p-3 flex md:block items-center gap-3">
      <div class="w-14 h-14 md:w-full md:h-auto md:aspect-[3/2] rounded-lg overflow-hidden bg-[#23262d] shrink-0"><div v-if="!f.gifUrl" class="w-full h-full grid place-items-center text-xs text-[#8d8d8d]">GIF</div><img v-else :src="f.gifUrl" :alt="f.name" loading="lazy" class="w-full h-full object-contain"></div>
      <div class="flex-1 flex items-center justify-between md:mt-2"><div><div class="font-bold text-sm capitalize">{{ f.name }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr(lab(f.muscle)) }}<template v-if="f.equipment"> · {{ $tr(lab(f.equipment)) }}</template></div></div><FavHeart :fav="f"/></div>
    </NuxtLink>
  </div>
</template>
