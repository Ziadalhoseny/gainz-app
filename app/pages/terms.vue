<template>
  <NuxtLink to="/about" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60">{{ $tr('Settings') }} › {{ $tr('About') }} ›</NuxtLink>
  <div class="page-head"><h1 class="text-3xl md:text-4xl font-extrabold">{{ $tr('Terms of use') }}</h1>
  <p class="text-sm text-[#CDCBCA]/80">{{ $tr('Last updated') }}: {{ $tr('Nov 30, 2026') }}</p></div>
  <div class="card bg-[#121212] p-5 md:p-6 mt-4 space-y-4 md:space-y-6">
      <div><b>1. {{ $tr('Using GainZ') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('GainZ is a training log. You can pick a split, log sets and view your progress. Use it at your own pace.') }}</p></div>
      <div><b>2. {{ $tr('Your account') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('You are responsible for keeping your login details safe. You can delete your account at any time from Settings.') }}</p></div>
      <div><b>3. {{ $tr('Health notice') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('GainZ is not medical advice. Talk to a doctor before starting a new training plan.') }}</p></div>
      <div><b>4. {{ $tr('Content') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Exercise data and GIFs belong to their owners. GainZ is a non-commercial project.') }}</p></div>
      <div><b>5. {{ $tr('Changes') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('We may update these terms. The date at the top shows the latest version.') }}</p></div>
    <p class="text-xs text-[#D41514]">{{ $tr('Placeholder text. Not final legal wording.') }}</p>
  </div>
</template>
