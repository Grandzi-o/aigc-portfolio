const categoryLabels = {
  design: { 商业视觉: 'Commercial Visual', 创意视觉: 'Creative Visual', 人物与角色: 'Character Design', 场景与空间: 'Environment Design', 平面与品牌: 'Graphic & Branding' },
  video: { 商业广告: 'Commercial Film', 创意短片: 'Creative Film', 视觉影像: 'Visual Motion', 动画与角色: 'Animation', 新媒体内容: 'Social Content' },
}

const projectPath = project => '/' + project.type + '/' + project.slug + '/'
const actionClass = 'inline-flex items-center gap-space-xs rounded-full bg-primary-container text-on-primary-fixed px-space-md py-2 font-label-lg text-label-lg'
const note = '示例作品 · Stitch 设计占位'

function image($, url, alt) {
  return $('<img class="h-full w-full object-cover" decoding="async">').attr({ src: url, alt })
}

export function renderArchive($, type, projects, contact) {
  const entries = projects.filter(project => project.type === type)
  const filters = $('.filter-btn, #video-filter-bar [data-filter]')
  const selected = { all: '全部' + (type === 'design' ? '作品' : '视频'), ...categoryLabels[type] }
  filters.each((i, node) => {
    const category = Object.keys(selected)[i]
    const count = entries.filter(p => category === 'all' || p.category === category).length
    $(node).attr({ 'data-filter': category, 'aria-pressed': String(i === 0), type: 'button' })
      .text(category === 'all' ? selected.all + ' (' + count + ')' : selected[category] + ' / ' + category + ' (' + count + ')')
  })
  filters.parent().addClass('filter-bar')
  $('#project-modal, #video-modal').remove()
  $('main h1').first().after('<p class="archive-note">标记为示例的内容来自 Stitch 设计稿。</p>')
  const grid = type === 'design' ? $('#gallery-container') : $('#video-grid')
  const originalCards = (type === 'design' ? $('.gallery-card') : $('#video-grid .video-item')).toArray()
  const featured = $('section.video-item').first()
  grid.empty()
  if (type === 'design') {
    $('main span').filter((_, item) => $(item).text().trim() === '48+').parent().remove()
    $('a[onclick*="triggerPdfDownload"]').each((_, link) => {
      if (contact.resume) $(link).attr({ href: contact.resume, download: '' })
      else $(link).remove()
    })
  }
  entries.forEach((project, index) => {
    const isFeatured = type === 'video' && index === 0 && featured.length
    const card = isFeatured ? featured : $(originalCards[(type === 'video' ? index - 1 : index) % originalCards.length]).clone()
    card.attr({ 'data-project': project.slug, 'data-category': project.category })
    const heading = card.find('h2, h4').first()
    heading.empty().append($('<a></a>').attr('href', projectPath(project)).text('《' + project.title + '》'))
    const cover = card.find('img, [style*="background-image"]').first()
    if (cover.is('img')) cover.attr({ src: project.cover, alt: project.title, loading: index > 1 ? 'lazy' : 'eager' })
    else cover.attr('style', 'background-image: url(' + JSON.stringify(project.cover) + ')').attr({ role: 'img', 'aria-label': project.title })
    card.find('p').first().text(project.background || '项目说明待补充')
    card.find('span, div').each((_, node) => {
      const element = $(node)
      if (element.children().length) return
      const label = element.text().trim()
      if (Object.keys(categoryLabels[type]).includes(label)) element.text(project.category)
      if (/^\d\d:\d\d/.test(label)) element.text(project.duration || '时长待补充')
      if (/^客户：|^PROJECT #|^20\d\d$/.test(label)) element.text(project.year || '')
    })
    if (project.placeholder) heading.after('<small class="archive-note">' + note + '</small>')
    if (type === 'design') card.find('a[onclick]').attr('href', projectPath(project))
    else {
      if (isFeatured) {
        const toolLabel = card.find('span').filter((_, el) => $(el).text().trim() === '完整技术管线：').first()
        toolLabel.parent().empty().append($('<span class="font-bold"></span>').text('使用工具 · ' + (project.tools || '待补充')))
        card.find('span').filter((_, el) => $(el).text().trim().startsWith('商业广告 ·')).text(project.category)
      } else {
        card.children().last().children().last().empty().append(
          $('<span class="font-label-sm text-label-sm text-outline"></span>').text('使用工具'),
          $('<span class="font-bold"></span>').text(project.tools || '待补充'),
        )
      }
      card.find('button[onclick]').each((i, button) => {
        if (i === 0) $(button).attr({ type: 'button', 'data-play': '', 'data-title': project.title, 'data-video': project.video || '', 'data-poster': project.cover, 'aria-label': '播放 ' + project.title })
        else $(button).replaceWith($('<a></a>').addClass(actionClass).attr('href', projectPath(project)).text('查看项目详情'))
      })
      if (!isFeatured) card.find('h4').parent().append($('<a class="text-primary font-bold"></a>').attr('href', projectPath(project)).text('查看项目详情'))
    }
    if (!isFeatured) grid.append(card)
  })
  if (!entries.length) featured.remove()
  const empty = $('<p class="archive-empty max-w-7xl mx-auto px-gutter" role="status">此分类暂无作品。</p>')
  if (entries.length) empty.attr('hidden', '')
  grid.closest('section').after(empty)
  $('body').append('<dialog class="player-dialog" aria-labelledby="player-title"><button type="button" data-close-player aria-label="关闭播放器">×</button><h2 id="player-title"></h2><div data-player-content></div></dialog>')
}

export function renderDetail($, project, projects) {
  const sections = $('main section')
  const archive = '/' + project.type + '/'
  sections.eq(0).find('a').first().attr('href', archive)
  sections.eq(0).find('a').parent().children().not('a').remove()
  sections.eq(1).find('h1').text(project.title)
  sections.eq(1).find('p').first().text(project.category + (project.placeholder ? ' · ' + note : ''))
  sections.eq(1).find('span').filter((_, item) => /APPROVED|SPEC-084|OCT 2025/.test($(item).text())).parent().remove()
  const cover = sections.eq(2).empty()
  const frame = $('<div class="detail-frame"></div>')
  if (project.type === 'video' && project.video) {
    frame.append($('<video controls playsinline preload="metadata"></video>').attr({ src: project.video, poster: project.cover, 'aria-label': project.title }))
  } else {
    frame.append(image($, project.cover, project.title))
    if (project.type === 'video') frame.append('<p class="media-note">视频文件待补充</p>')
  }
  cover.append(frame)

  const narrative = sections.eq(3).find('h2')
  const text = value => value || '待补充'
  narrative.eq(0).text('项目背景').siblings('p').first().text(text(project.background))
  narrative.eq(1).text('创意概念').siblings('p').first().text(text(project.concept))
  narrative.each((_, heading) => $(heading).siblings('p').nextAll('div').remove())
  for (const [index, label, value] of [[3, '设计思路', project.approach], [4, 'AI 制作流程', project.workflow], [4, '使用工具', project.tools]]) {
    if (index === 4 && label === 'AI 制作流程') sections.eq(4).empty()
    sections.eq(index).append($('<div class="content-card"></div>').append($('<h2></h2>').text(label), $('<p></p>').text(text(value))))
  }
  sections.eq(5).empty().append('<h2 class="font-headline-lg text-headline-lg font-black">最终作品</h2>')
  const gallery = $('<div class="detail-gallery"></div>')
  for (const asset of project.gallery ?? [project.cover]) gallery.append(image($, asset, project.title).attr('loading', 'lazy'))
  sections.eq(5).append(gallery)

  const siblings = projects.filter(item => item.type === project.type)
  const index = siblings.indexOf(project)
  sections.eq(6).find('a').each((i, element) => {
    const sibling = siblings[index + (i === 0 ? -1 : 1)]
    if (!sibling) $(element).remove()
    else $(element).attr('href', projectPath(sibling)).text((i ? '下一个项目 · ' : '上一个项目 · ') + sibling.title)
  })
  sections.eq(6).append($('<a class="detail-back"></a>').attr('href', archive).text('返回作品列表'))
}
