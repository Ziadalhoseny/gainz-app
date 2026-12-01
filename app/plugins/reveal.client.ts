// Fade/slide cards and page headers in as they enter the viewport.
// Disabled under prefers-reduced-motion (CSS side). One IntersectionObserver,
// one MutationObserver; elements are tagged once via dataset.
export default defineNuxtPlugin((nuxtApp) => {
  if (typeof IntersectionObserver === 'undefined') return
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        (e.target as HTMLElement).classList.add('rv-in')
        io.unobserve(e.target)
      }
    }
  }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' })

  const tag = () => {
    document.querySelectorAll('main .card, main .page-head').forEach((el) => {
      const h = el as HTMLElement
      if (!h.dataset.rv) {
        h.dataset.rv = '1'
        h.classList.add('rv')
        io.observe(h)
      }
    })
  }

  let queued = false
  const schedule = () => {
    if (queued) return
    queued = true
    setTimeout(() => { queued = false; tag() }, 50)
  }

  nuxtApp.hook('page:finish', schedule)
  const mo = new MutationObserver(schedule)
  mo.observe(document.body, { childList: true, subtree: true })
})
