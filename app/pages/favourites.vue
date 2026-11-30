<script setup lang="ts">
const favs = useFavs(); onMounted(() => favs.load())
const lab = (m?: string) => m ? m.charAt(0).toUpperCase() + m.slice(1) : ''
</script>
<template>
  <div class="md:flex md:items-end md:justify-between">
    <div>
      <NuxtLink to="/muscles" class="text-sm text-[#CDCBCA]">{{ $tr('‹ Muscles') }}</NuxtLink>
      <h1 class="text-3xl font-bold">{{ $tr('Favourites') }}</h1>
    </div>
    <p v-if="favs.list.length" class="text-sm text-[#CDCBCA] mt-1">{{ favs.list.length }} {{ $tr('exercises') }}</p>
  </div>
  <p v-if="!favs.list.length" class="mt-8 text-[#CDCBCA]">{{ $tr('No favourites yet. Tap the heart on any exercise and it shows up here.') }}</p>
  <div class="mt-4 space-y-3 md:space-y-0 md:grid md:grid-cols-4 gap-3">
    <NuxtLink v-for="f in favs.list" :key="f.id" :to="`/exercise/${f.id}`" class="card bg-[#0b0b0b] p-2.5 md:p-3 flex md:block items-center gap-3">
      <div class="w-14 h-14 md:w-full md:h-auto md:aspect-[4/3] rounded-lg overflow-hidden bg-[#23262d] shrink-0"><img :src="f.gifUrl" :alt="f.name" loading="lazy" class="w-full h-full object-contain bg-white"></div>
      <div class="flex-1 flex items-center justify-between md:mt-2"><div><div class="font-bold text-sm capitalize">{{ f.name }}</div><div class="text-xs text-[#CDCBCA]">{{ lab(f.muscle) }}</div></div><FavHeart :fav="f"/></div>
    </NuxtLink>
  </div>
</template>
