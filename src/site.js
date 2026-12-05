const filterBar = document.querySelector('.portfolio-filters')
const cards = [...document.querySelectorAll('[data-category]')]

if (filterBar) {
  const options = [...filterBar.querySelectorAll('[data-filter]')]
  const storageKey = location.pathname + ':category'
  function applyFilter(category) {
    for (const card of cards) card.hidden = category !== 'all' && card.dataset.category !== category
    for (const option of options) option.setAttribute('aria-pressed', String(option.dataset.filter === category))
    document.querySelector('.featured-works')?.toggleAttribute('hidden', category !== 'all')
    document.querySelector('[data-empty]').hidden = cards.some(card => !card.hidden)
  }
  const saved = sessionStorage.getItem(storageKey)
  applyFilter(options.some(option => option.dataset.filter === saved) ? saved : 'all')
  for (const option of options) option.addEventListener('click', () => {
    applyFilter(option.dataset.filter)
    sessionStorage.setItem(storageKey, option.dataset.filter)
  })
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close())
}

const player = document.querySelector('[data-player]')
if (player) {
  const frame = player.querySelector('[data-media]')
  for (const trigger of document.querySelectorAll('[data-play]')) {
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const { title, video, poster, kind, summary } = trigger.dataset
      player.querySelector('h2').textContent = title
      player.querySelector('[data-kind]').textContent = kind
      player.querySelector('[data-summary]').textContent = summary
      player.querySelector('[data-full-detail]').href = trigger.href
      function showPoster(message) {
        const note = document.createElement('p')
        note.textContent = message
        note.setAttribute('role', 'status')
        frame.replaceChildren(note)
        if (poster) {
          const image = new Image()
          image.src = poster
          image.alt = ''
          frame.prepend(image)
        }
      }
      if (video) {
        const media = document.createElement('video')
        media.controls = true
        media.playsInline = true
        media.poster = poster
        media.setAttribute('aria-label', title)
        media.addEventListener('error', () => {
          if (player.open && media.isConnected) showPoster('视频暂时无法播放，请稍后重试。')
        })
        media.src = video
        frame.replaceChildren(media)
        player.showModal()
        media.play().catch(() => {})
      } else {
        showPoster('成片待补充。')
        player.showModal()
      }
    })
  }
  player.addEventListener('close', () => {
    frame.querySelector('video')?.pause()
    frame.replaceChildren()
  })
}

for (const video of document.querySelectorAll('[data-work-video]')) {
  const showError = () => { video.nextElementSibling.hidden = false }
  video.addEventListener('error', showError)
  if (video.error) showError()
}

const lightbox = document.querySelector('[data-lightbox]')
if (lightbox) {
  let visibleAssets = []
  let index = 0
  const image = lightbox.querySelector('img')
  function show(offset) {
    index = (index + offset + visibleAssets.length) % visibleAssets.length
    const { image: src, title, owner } = visibleAssets[index].dataset
    image.src = src
    image.alt = title
    lightbox.querySelector('h2').textContent = title
    lightbox.querySelector('[data-asset-project]').textContent = owner
  }
  const assets = [...document.querySelectorAll('[data-asset]')]
  for (const asset of assets) asset.addEventListener('click', () => {
    visibleAssets = assets.filter(item => !item.closest('[hidden]'))
    index = visibleAssets.indexOf(asset)
    for (const button of lightbox.querySelectorAll('[data-step]')) button.disabled = visibleAssets.length < 2
    show(0)
    lightbox.showModal()
  })
  for (const control of lightbox.querySelectorAll('[data-step]')) {
    control.addEventListener('click', () => show(Number(control.dataset.step)))
  }
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(-1)
    if (event.key === 'ArrowRight') show(1)
  })
}

const rain = document.querySelector('.cinema-rain')
function playRain() {
  if (!rain) return
  if (!rain.getAttribute('src')) rain.src = rain.dataset.src
  rain.play().catch(() => {})
}
if (rain) {
  rain.addEventListener('playing', () => rain.classList.add('is-playing'))
  rain.addEventListener('error', () => rain.classList.remove('is-playing'))
}

const stage = document.querySelector('.intro-stage')
if (stage) {
  const video = stage.querySelector('video')
  const poster = document.querySelector('.poster')
  const skip = stage.querySelector('[data-skip-intro]')
  const opening = document.querySelector('#cinema-opening')?.content.firstElementChild.cloneNode(true)
  if (opening) stage.prepend(opening)
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  let attempt = 0
  function finish(reveal = false) {
    const current = ++attempt
    video.pause()
    stage.classList.toggle('intro-dissolve', reveal)
    stage.hidden = !reveal
    if (reveal) {
      setTimeout(() => { if (current === attempt) stage.hidden = true }, 480)
    }
    skip.hidden = true
    poster.inert = false
    poster.classList.remove('intro-playing')
    poster.classList.add('intro-overlay')
    stage.closest('main').classList.toggle('scene-reveal', reveal)
    playRain()
  }
  async function start() {
    const current = ++attempt
    sessionStorage.setItem('portfolio-intro-seen', 'true')
    if (!video.getAttribute('src')) video.src = video.dataset.src
    video.muted = true
    video.currentTime = 0
    stage.hidden = false
    stage.classList.remove('intro-dissolve')
    stage.closest('main').classList.remove('scene-reveal')
    rain?.pause()
    skip.hidden = false
    poster.inert = true
    poster.classList.remove('intro-overlay')
    poster.classList.add('intro-playing')
    if (opening) {
      opening.classList.remove('doors-open', 'opening-done')
      const images = [...opening.querySelectorAll('img')]
      await Promise.race([Promise.allSettled(images.map(image => image.decode())), wait(1600)])
      if (current !== attempt) return
      if (images.every(image => image.naturalWidth)) {
        await wait(120)
        if (current !== attempt) return
        opening.classList.add('doors-open')
        await wait(1220)
        if (current !== attempt) return
      } else {
        opening.classList.add('opening-done')
      }
    }
    const timeout = setTimeout(() => { if (current === attempt) finish() }, 6000)
    try {
      await video.play()
      if (current === attempt) opening?.classList.add('opening-done')
    } catch {
      if (current === attempt) finish()
    } finally {
      clearTimeout(timeout)
    }
  }
  video.addEventListener('ended', () => finish(true))
  video.addEventListener('error', () => finish())
  skip.addEventListener('click', () => {
    finish()
    poster.querySelector('a')?.focus()
  })
  document.querySelector('[data-replay-intro]').addEventListener('click', () => {
    start()
    if (!skip.hidden) skip.focus()
  })
  if (!sessionStorage.getItem('portfolio-intro-seen')) start()
  else playRain()
  window.addEventListener('pagehide', () => {
    if (!stage.hidden) {
      attempt++
      video.pause()
      stage.hidden = true
      poster.inert = false
      poster.classList.remove('intro-playing')
    }
    rain?.pause()
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted && stage.hidden) playRain()
  })
} else {
  playRain()
}
