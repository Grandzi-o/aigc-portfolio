const videoCategories = ['商业广告', '真人短剧', 'AI 漫剧', 'AI 影游', '创意实验']
const assetCategories = ['人物资产', '场景资产', '道具资产', '产品视觉']

export const projectPath = project => '/' + project.type + '/' + project.slug + '/'

const text = ($, tag, value) => $(tag).text(value)
const link = ($, label, href) => text($, '<a class="portfolio-button"></a>', label).attr('href', href)
const image = ($, src, alt) => $('<img loading="lazy" decoding="async">').attr({ src, alt })

function section($, title, value) {
  const block = $('<section class="portfolio-panel"></section>').append(text($, '<h2></h2>', title))
  if (Array.isArray(value) && value.length) {
    const list = $('<ul></ul>')
    for (const item of value) list.append(text($, '<li></li>', item))
    return block.append(list)
  }
  return block.append(text($, '<p></p>', value?.length ? value : '资料待补充'))
}

function filters($, categories) {
  const bar = $('<div class="portfolio-filters" role="group" aria-label="分类筛选"></div>')
  for (const [index, category] of ['all', ...categories].entries()) {
    bar.append(text($, '<button type="button"></button>', index ? category : '全部作品')
      .attr({ 'data-filter': category, 'aria-pressed': String(index === 0) }))
  }
  return bar
}

function workCard($, project, playback) {
  const card = $('<article class="portfolio-card"></article>')
    .attr('data-category', project.category)
  const action = playback ? $('<a data-play class="work-card-action"></a>') : $('<a class="work-card-action"></a>')
  action.attr('href', projectPath(project))
  if (playback) action.attr({
    'data-video': project.video || '',
    'data-poster': project.cover || '',
    'data-title': project.title,
    'data-kind': project.category,
    'data-summary': project.summary || project.background || '',
  })
  if (project.cover) action.append(image($, project.cover, ''))
  const copy = $('<div class="portfolio-copy"></div>').append(
    text($, '<p class="portfolio-meta"></p>', [project.category, project.duration].filter(Boolean).join(' · ')),
    text($, '<h2></h2>', project.title),
  )
  if (project.tools?.length) copy.append(text($, '<p></p>', '使用工具 · ' + [].concat(project.tools).join('、')))
  if (project.summary || project.background) copy.append(text($, '<p></p>', project.summary || project.background))
  copy.append(text($, '<span class="portfolio-cta"></span>', playback ? '播放作品' : '查看项目案例'))
  return card.append(action.append(copy))
}

function lightbox($) {
  $('body').append('<dialog class="portfolio-dialog" data-lightbox aria-labelledby="asset-title"><button class="dialog-close" type="button" data-close aria-label="关闭大图">×</button><h2 id="asset-title"></h2><img alt=""><p data-asset-project></p><div class="lightbox-controls"><button type="button" data-step="-1">上一张</button><button type="button" data-step="1">下一张</button></div></dialog>')
}

function assetCard($, asset, project) {
  return $('<article class="portfolio-card asset-card"></article>').attr('data-category', asset.category)
    .append($('<button type="button" data-asset></button>').attr({
      'data-image': asset.src, 'data-title': asset.name, 'data-owner': project.title,
    }).append(image($, asset.src, ''), $('<div class="portfolio-copy"></div>').append(
      text($, '<h2></h2>', asset.name), text($, '<p></p>', project.title),
    )))
}

function renderWork($, main, projects) {
  const videos = projects.filter(project => project.type === 'video')
  const featured = videos.filter(project => project.featured)
  const feature = $('<section class="featured-works"><h2>精选作品</h2></section>')
  const featuredGrid = $('<div class="portfolio-grid"></div>')
  for (const project of featured) featuredGrid.append(workCard($, project, true).removeAttr('data-category'))
  feature.append(featured.length ? featuredGrid : '<p class="portfolio-muted">精选作品素材待补充。</p>')
  const grid = $('<div class="portfolio-grid"></div>')
  for (const project of videos) grid.append(workCard($, project, true))
  main.append(feature, filters($, videoCategories), grid, '<p data-empty role="status">此分类暂无已发布作品。</p>')
  $('body').append('<dialog class="portfolio-dialog" data-player aria-labelledby="player-title"><button class="dialog-close" type="button" data-close aria-label="关闭播放器">×</button><h2 id="player-title"></h2><p data-kind></p><div class="player-frame" data-media></div><p data-summary></p><a class="portfolio-button" data-full-detail>进入完整详情</a></dialog>')
}

function renderDetail($, main, project) {
  main.prepend(link($, '返回' + (project.type === 'video' ? '作品集' : '创意项目'), project.type === 'video' ? '/video/' : '/creative/'))
  main.append(text($, '<p class="portfolio-meta"></p>', project.category))
  if (project.video) {
    main.append($('<video class="detail-media" controls playsinline preload="none" data-work-video></video>')
      .attr({ src: project.video, poster: project.cover, 'aria-label': project.title }),
    '<p class="portfolio-muted" data-video-error hidden>视频暂时无法播放，请稍后重试。</p>')
  } else if (project.cover) {
    main.append(image($, project.cover, project.title).removeAttr('loading').addClass('detail-media'))
    if (project.type === 'video') main.append('<p class="portfolio-muted">成片待补充。</p>')
  }
  const modules = [
    ['项目背景', project.background], ['创意构思', project.concept],
    ['视觉定位', project.visualDirection || project.approach], ['分镜脚本', project.storyboard],
    ['AI 制作流程', project.workflow], ['最终成果', project.outcome], ['创作工具', project.tools],
  ]
  for (const [title, value] of modules) if (value?.length) main.append(section($, title, value))
  const assets = [
    ...(project.assets ?? []),
    ...(project.gallery ?? []).map(src => ({ src, name: project.title })),
  ]
  const groups = new Map()
  for (const asset of assets) {
    const category = asset.category || '项目图集'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category).push(asset)
  }
  for (const [category, items] of groups) {
    const gallery = $('<div class="portfolio-grid"></div>')
    for (const asset of items) gallery.append(assetCard($, asset, project))
    main.append($('<section class="detail-assets"></section>').append(text($, '<h2></h2>', category), gallery))
  }
  if (assets.length) lightbox($)
}

export function renderPortfolio($, key, title, projects, profile, contact, project) {
  const main = $('<main class="portfolio-main"></main>').append(text($, '<h1></h1>', title))
  $('main').replaceWith(main)
  if (project) return renderDetail($, main, project)
  if (key === 'video') return renderWork($, main, projects)
  if (key === 'design') {
    const grid = $('<div class="portfolio-grid"></div>')
    for (const item of projects) {
      for (const asset of item.assets ?? []) grid.append(assetCard($, asset, item))
    }
    main.append(filters($, assetCategories), grid, '<p data-empty role="status">此分类暂无已发布资产。</p>')
    lightbox($)
    return
  }
  if (key === 'creative') {
    const grid = $('<div class="portfolio-grid"></div>')
    for (const item of projects.filter(item => item.creative || item.type === 'design')) grid.append(workCard($, item, false))
    main.append(grid.children().length ? grid : '<p class="portfolio-muted">项目案例素材待补充。</p>')
    return
  }
  const grid = $('<div class="portfolio-grid info-grid"></div>')
  main.append(grid)
  if (key === 'contact') {
    const email = section($, '联系邮箱', contact.email ? '' : '邮箱待补充')
    if (contact.email) email.find('p').replaceWith(link($, contact.email, 'mailto:' + contact.email))
    const phone = section($, '手机号码', contact.phone ? '' : '号码待补充')
    if (contact.phone) phone.find('p').replaceWith(link($, contact.phone, 'tel:' + contact.phone))
    const wechat = section($, '微信二维码', contact.qrImage ? '' : '二维码待补充')
    if (contact.qrImage) wechat.find('p').replaceWith(image($, contact.qrImage, '刘帅的微信二维码').addClass('contact-qr'))
    const douyin = section($, '抖音作品主页', contact.douyin ? '' : '主页待补充')
    if (contact.douyin) douyin.find('p').replaceWith(link($, '访问抖音作品主页', contact.douyin))
    grid.append(wechat, email, phone, douyin)
    return
  }
  main.find('h1').after(text($, '<p class="profile-lead"></p>', profile.name + ' · ' + profile.role))
  if (key === 'about' || key === 'resume') {
    if (contact.resume) grid.before(link($, '下载 PDF 简历', contact.resume).attr('download', ''))
    else grid.before('<p class="portfolio-muted">PDF 简历待补充。</p>')
  }
  const sections = [
    ['个人信息', [profile.name, profile.role, profile.location === '待补充' ? '' : profile.location].filter(Boolean)],
    ['个人简介', profile.intro], ['求职方向', profile.careerGoal], ['工作经历', profile.experience],
    ['项目经历', profile.projectExperience], ['专业能力', profile.skills], ['AI 工具', profile.aiTools],
  ]
  if (key === 'about') sections.splice(2, 0, ['创作理念', profile.philosophy])
  if (key === 'about' || key === 'resume') sections.splice(3, 0, ['个人优势', profile.strengths], ['教育背景', profile.education])
  for (const [heading, value] of sections) grid.append(section($, heading, value))
}
