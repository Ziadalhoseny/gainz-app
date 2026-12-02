<template>
  <NuxtLink to="/about" class="back-link">‹ {{ $tr('About') }}</NuxtLink>
  <div class="page-head"><h1 class="text-3xl md:text-4xl font-extrabold">{{ $tr('Privacy policy') }}</h1>
  <p class="text-sm text-[#CDCBCA]/80">{{ $tr('Last updated') }}: {{ $tr('Nov 30, 2026') }}</p></div>
  <div class="card bg-[#121212] p-5 md:p-6 mt-4 space-y-4 md:space-y-6">
      <div><b>1. {{ $tr('What we store') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Your name, email, goal, height, weight, age, plans, workouts and favourites.') }}</p></div>
      <div><b>2. {{ $tr('Why we store it') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('To show your plans and progress and to keep them when you change device.') }}</p></div>
      <div><b>3. {{ $tr('Sharing') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('We do not sell your data. We do not show ads. Exercise GIFs load directly from an external provider (ExerciseDB / AscendAPI), which can see your IP address and browser details like any website, but not your account data.') }}</p></div>
      <div><b>4. {{ $tr('Your control') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('You can export your data or delete your account from Settings. Deleting removes your data.') }}</p></div>
      <div><b>5. {{ $tr('Contact') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Questions about privacy? Email ') }}<a class="underline" href="mailto:ziadalhoseny7@gmail.com">ziadalhoseny7@gmail.com</a></p></div>
    <p class="text-xs text-[#D41514]">{{ $tr('Placeholder text. Not final legal wording.') }}</p>
  </div>
</template>
