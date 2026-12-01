export default defineNuxtConfig({
  compatibilityDate: '2026-11-30',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss', '@nuxtjs/i18n'],
  css: ['~/assets/css/tokens.css'],
  typescript: { strict: true },
  i18n: {
    locales: [
      { code: 'en', language: 'en-US', dir: 'ltr', file: 'en.json', name: 'English' },
      { code: 'ar', language: 'ar-EG', dir: 'rtl', file: 'ar.json', name: 'العربية' }
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    langDir: 'locales',
    detectBrowserLanguage: { useCookie: true, cookieKey: 'gainz_lang' }
  },
  runtimeConfig: {
    public: {
      firebaseApiKey: '', firebaseAuthDomain: '', firebaseProjectId: '',
      firebaseStorageBucket: '', firebaseMessagingSenderId: '', firebaseAppId: '',
      useEmulators: '',
      authEmulatorUrl: '', firestoreEmulatorHost: '', firestoreEmulatorPort: '', firestoreEmulatorSsl: ''
    }
  },
  app: {
    head: {
      title: 'GainZ', meta: [{ name: 'theme-color', content: '#080808' }],
      script: [{ innerHTML: "try{var s=sessionStorage.getItem('gainz_splash')}catch(e){var s=null};if(!s||/[?&]splash\\b/.test(location.search)){document.documentElement.classList.add('splash-pending')}" }],
      style: [{ innerHTML: 'html.splash-pending body{background:radial-gradient(58% 42% at 50% 38%,#7a100e 0%,#250606 45%,#0a0404 75%,#080808 100%)}html.splash-pending #__nuxt{visibility:hidden}@media(min-width:768px){html.splash-pending body{background:linear-gradient(180deg,#3b3a3a 0%,#4a4443 25%,#623534 50%,#8a1c1b 75%,#ce1514 100%)}}' }]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  }
})
