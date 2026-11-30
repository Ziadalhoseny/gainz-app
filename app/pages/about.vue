<template><h1 class="text-3xl font-bold">{{ $tr('About GainZ') }}</h1>
<div class="card bg-black p-4 mt-4 max-w-lg text-sm space-y-2"><p>{{ $tr('GainZ is a personal, non-commercial project for building your own training plan and tracking your lifts.') }}</p>
<p>{{ $tr('Exercise data and GIFs come from ExerciseDB by') }} <a class="underline" href="https://oss.exercisedb.dev/docs" target="_blank" rel="noopener">AscendAPI</a>{{ $tr('. The dataset is free and this project is non-commercial.') }}</p>
<NuxtLink to="/terms" class="underline block">{{ $tr('Terms of use') }}</NuxtLink><NuxtLink to="/privacy" class="underline block">{{ $tr('Privacy policy') }}</NuxtLink></div></template>
