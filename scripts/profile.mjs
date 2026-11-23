const button = 'inline-flex items-center justify-center gap-space-xs px-space-md py-3 rounded-full bg-primary-container text-on-primary-fixed font-label-lg text-label-lg font-bold shadow-md'
const panel = 'rounded-xl bg-surface-container-low p-space-lg shadow-md'

function link($, label, href, className = button) {
  return $('<a></a>').text(label).attr({ href, class: className })
}

function card($, title, label) {
  return $('<div></div>').addClass(panel).append(
    $('<div class="eyebrow"></div>').text(label),
    $('<h2 class="font-headline-sm text-headline-sm font-black"></h2>').text(title),
  )
}

export function renderAbout($, profile) {
  const main = $('main')
  const wrapper = main.find('.max-w-7xl').first()
  const grid = wrapper.find('.lg\\:grid-cols-12').first()
  const columns = grid.children()
  main.find('section').first().empty().append($('<p class="text-center font-label-lg text-label-lg font-bold"></p>').text(profile.role))
  wrapper.find('h1').next('p').text(profile.role)
  wrapper.find('h1').parent().siblings().remove()
  const left = columns.eq(0).empty()
  const right = columns.eq(1).empty()
  const portrait = $('<div class="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface-container"></div>')
  portrait.append($('<img class="w-full h-full object-cover">').attr({
    src: profile.portrait || '/media/c487c082b8633fa8.jpg',
    alt: profile.portrait ? profile.name + '的个人头像' : 'Stitch 视觉稿中的示例头像',
  }))
  if (!profile.portrait) portrait.append('<span class="media-note">示例头像 · 待替换</span>')
  const bio = $('<section></section>').addClass(panel).append(
    portrait,
    $('<h2 class="font-headline-md text-headline-md font-black mt-space-md"></h2>').text(profile.name + ' · ' + profile.nameEnglish),
    $('<p class="eyebrow"></p>').text(profile.role + ' / 所在地：' + profile.location),
    $('<p></p>').text(profile.intro),
    $('<div class="content-card"></div>').append('<h3>求职意向</h3>', $('<p></p>').text(profile.careerGoal)),
    link($, '查看联系方式', '/contact/'),
  )
  left.append(bio)
  for (const [title, label, items] of [
    ['工作经历', 'EXPERIENCE', profile.experience],
    ['项目经历', 'PROJECTS', profile.projectExperience],
    ['专业技能', 'SKILLS', profile.skills],
    ['AI 工具', 'AI TOOLKIT', profile.aiTools],
    ['设计及视频制作软件', 'PRODUCTION', profile.productionSoftware],
  ]) {
    const block = card($, title, label)
    const list = $('<ul class="profile-list"></ul>')
    for (const item of items) list.append($('<li></li>').text(item))
    right.append(block.append(items.length ? list : '<p class="archive-note">待补充</p>'))
  }
  grid.nextAll().remove()
}

export function renderContact($, contact) {
  const sections = $('main section')
  sections.eq(0).find('p').first().text('欢迎交流求职机会、视觉设计与视频创作合作。')
  sections.eq(0).find('.animate-ping').parent().remove()
  sections.eq(0).find('span').filter((_, item) => $(item).text().trim() === '24H 极速响应').parent().remove()
  sections.eq(0).find('span').filter((_, item) => $(item).text().trim() === 'CREATIVE STATUS').closest('div').parent().remove()
  const contacts = sections.eq(1).empty().append('<div class="contact-grid"></div>').children()
  const email = card($, '电子邮箱', 'EMAIL').addClass('contact-email')
  for (const [label, address] of [['主邮箱', contact.email], ['备用邮箱', contact.backupEmail]]) {
    if (address) email.append(link($, address, 'mailto:' + address, 'contact-address').attr('aria-label', label + ' ' + address))
    else if (label === '主邮箱') email.append('<p class="archive-note">邮箱待补充</p>')
  }
  if (contact.email) email.append(link($, '打开邮件客户端', 'mailto:' + contact.email))
  const wechat = card($, '微信', 'WECHAT').addClass('contact-wechat')
  wechat.append($('<p class="contact-address"></p>').text(contact.wechat || '微信号待补充'))
  if (contact.wechat) wechat.append($('<button type="button"></button>').addClass(button).attr('data-copy', contact.wechat).text('复制微信号'))
  const qr = $('<div class="qr"></div>')
  if (contact.qrImage) qr.append($('<img alt="个人微信二维码">').attr('src', contact.qrImage))
  else qr.text('二维码待补充')
  wechat.append(qr)
  contacts.append(email, wechat)
  const resume = sections.eq(2)
  if (contact.resume) resume.empty().append(card($, '个人简历', 'RESUME').append(link($, '下载简历', contact.resume).attr('download', '')))
  else resume.remove()
  const social = sections.eq(3).empty().append('<h2 class="font-headline-sm text-headline-sm font-black">社交平台</h2><div class="social-grid"></div>')
  for (const item of contact.social) {
    const block = $('<div></div>').addClass(panel)
    block.append(item.url ? link($, item.label, item.url, 'font-bold').attr({ target: '_blank', rel: 'noopener noreferrer' }) : $('<span class="archive-note"></span>').text(item.label + ' · 待补充'))
    social.find('.social-grid').append(block)
  }
  $('#copy-toast').remove()
  $('main').append('<p class="clipboard-status" role="status" hidden></p>')
}
