const filters = [...document.querySelectorAll('[data-filter]')]
const cards = [...document.querySelectorAll('[data-project]')]
const empty = document.querySelector('.archive-empty')

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter
    let visible = 0
    for (const card of cards) {
      card.hidden = category !== 'all' && card.dataset.category !== category
      if (!card.hidden) visible++
    }
    for (const option of filters) option.setAttribute('aria-pressed', String(option === filter))
    empty.hidden = visible !== 0
    document.querySelector('#video-grid')?.closest('section').toggleAttribute('hidden',
      !cards.some(card => !card.hidden && card.closest('#video-grid')))
  })
}

const dialog = document.querySelector('.player-dialog')
if (dialog) {
  const content = dialog.querySelector('[data-player-content]')
  for (const trigger of document.querySelectorAll('[data-play]')) {
    trigger.addEventListener('click', () => {
      const { title, video, poster } = trigger.dataset
      dialog.querySelector('h2').textContent = title
      if (video) {
        const player = document.createElement('video')
        player.controls = true
        player.playsInline = true
        player.src = video
        player.poster = poster
        player.addEventListener('error', () => {
          const message = document.createElement('p')
          message.textContent = '视频加载失败，请检查资源地址。'
          content.append(message)
        }, { once: true })
        content.replaceChildren(player)
        dialog.showModal()
        player.play().catch(() => {})
      } else {
        const cover = new Image()
        cover.src = poster
        cover.alt = title
        const message = document.createElement('p')
        message.textContent = '视频文件待补充'
        content.replaceChildren(cover, message)
        dialog.showModal()
      }
    })
  }
  dialog.querySelector('[data-close-player]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => content.replaceChildren())
}

for (const trigger of document.querySelectorAll('[data-copy]')) {
  trigger.addEventListener('click', async () => {
    const status = document.querySelector('.clipboard-status')
    try {
      await navigator.clipboard.writeText(trigger.dataset.copy)
      status.textContent = '微信号已复制'
    } catch {
      status.textContent = '复制失败，请手动复制微信号。'
    }
    status.hidden = false
  })
}
