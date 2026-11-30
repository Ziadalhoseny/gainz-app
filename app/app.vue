<script setup lang="ts">
import { useAuth } from '~/stores/auth'
const { locale } = useI18n()
useHead(() => ({ link: [{rel:'manifest',href:'/manifest.webmanifest'},{rel:'apple-touch-icon',href:'/icon-192.png'}], meta: [{name:'theme-color',content:'#0b0b0b'}], htmlAttrs: { lang: locale.value, dir: locale.value === 'ar' ? 'rtl' : 'ltr' } }))
</script>
<template><SplashScreen /><NuxtLayout><NuxtPage :key="(useAuth().user?.uid || 'guest') + useRoute().path" /></NuxtLayout></template>
