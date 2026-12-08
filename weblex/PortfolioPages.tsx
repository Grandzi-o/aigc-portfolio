import React, { useEffect, useId, useRef, useState } from 'react'
import { AppWindow, ChevronLeft, ChevronRight, Image, Play, X } from 'lucide-react'
import portfolio from '../src/data/portfolio.json'
import brands from '../src/data/brands.json'
import contact from '../src/data/contact.json'
import profile from '../src/data/profile.json'
import { media } from './routes'

const categories = [
  ['drama', 'AI短剧 / 漫剧'],
  ['ad', 'AI商业广告'],
  ['creative', 'AI影游 / 创意视频'],
] as const
type Picture = { src: string; alt: string }
type BrandPicture = { src: string; width: number; height: number; trimTop?: number; trimBottom?: number }
type Brand = { id: string; title: string; images: BrandPicture[] }
type ProductionSection = { title: string; document?: string; images?: Picture[] }
type Work = {
  id: string; title: string; category: string; summary: string
  cover?: string; coverPosition?: string; video?: string; tools?: string[]; duration?: string; creative?: string; images?: Picture[]; production?: ProductionSection[]
}
type CaseSection = { title: string; text?: string; script?: string[]; document?: string; images?: Picture[]; video?: string }
type Case = { workId: string; sections: CaseSection[] }
const works: Work[] = portfolio.works
const cases: Case[] = portfolio.cases

function PageIntro({ title, subtitle, children }: React.PropsWithChildren<{ title: string; subtitle?: string }>) {
  return <header className="page-intro"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}{children}</header>
}

function Dialog({ title, children, onClose, onKeyDown }: React.PropsWithChildren<{
  title: string
  onClose: () => void
  onKeyDown?: React.KeyboardEventHandler<HTMLDialogElement>
}>) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current!
    const focused = document.activeElement
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      if (focused instanceof HTMLElement) focused.focus()
    }
  }, [])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onKeyDown={onKeyDown}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="dialog-body">
        <div className="dialog-heading"><h2 id={titleId}>{title}</h2>
          <button type="button" aria-label="关闭详情" onClick={onClose}><X aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Video({ src, cover, label }: { src: string; cover?: string; label: string }) {
  return <video className="film" aria-label={label} controls playsInline preload="none"
    poster={cover ? media(cover) : undefined} src={media(src)} />
}

type SelectPicture = (image: Picture, index: number, images: Picture[]) => void

function Gallery({ images, onSelect, assetType }: {
  images: Picture[]
  onSelect: SelectPicture
  assetType?: string
}) {
  return <div className="gallery" data-asset-type={assetType}>{images.map((image, index) => (
    <button key={image.src} type="button" onClick={() => onSelect(image, index, images)} aria-label={'放大查看：' + image.alt}>
      <img loading="lazy" src={media(image.src)} alt={image.alt} />
    </button>
  ))}</div>
}

function ImageDialog({ image, onClose }: { image: Picture; onClose: () => void }) {
  return <Dialog title={image.alt} onClose={onClose}>
    <img className="full-image" src={media(image.src)} alt={image.alt} />
  </Dialog>
}

function AssetDialog({ images, initialIndex, onClose }: { images: Picture[]; initialIndex: number; onClose: () => void }) {
  const [index, setIndex] = useState(initialIndex)
  const image = images[index]
  const hasMultiple = images.length > 1

  function move(offset: number) {
    setIndex(current => (current + offset + images.length) % images.length)
  }

  return <Dialog title={image.alt} onClose={onClose} onKeyDown={event => {
    if (!hasMultiple || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }}>
    <div className={hasMultiple ? 'asset-stage asset-stage-nav' : 'asset-stage'}>
      {hasMultiple && <button type="button" onClick={() => move(-1)} aria-label="上一张"><ChevronLeft aria-hidden="true" /></button>}
      <img className="full-image" src={media(image.src)} alt={image.alt} />
      {hasMultiple && <button type="button" onClick={() => move(1)} aria-label="下一张"><ChevronRight aria-hidden="true" /></button>}
    </div>
    {hasMultiple && <p className="asset-counter" aria-live="polite">{index + 1} / {images.length}</p>}
  </Dialog>
}

function ProductionDetails({ sections, onSelect }: {
  sections: ProductionSection[]
  onSelect: SelectPicture
}) {
  const assetTypes = ['人物资产', '场景资产', '道具资产']
  const assetImages = assetTypes.flatMap(title => sections.flatMap(section =>
    section.title === title && !section.document ? section.images ?? [] : []
  ))

  function openImage(image: Picture, index: number, images: Picture[]) {
    const assetIndex = assetImages.indexOf(image)
    if (assetIndex < 0) onSelect(image, index, images)
    else onSelect(image, assetIndex, assetImages)
  }

  return (
    <details className="production-details">
      <summary>制作详情</summary>
      <div className="production-sections">
        {sections.map(section => section.document ? (
          <details key={section.title} className="production-document">
            <summary>{section.title}</summary>
            <div className="production-text">{section.document}</div>
          </details>
        ) : (
          <section key={section.title}>
            <h3>{section.title}</h3>
            {section.images && <Gallery images={section.images} onSelect={openImage} assetType={section.title} />}
          </section>
        ))}
      </div>
    </details>
  )
}

export function WorksPage() {
  const [category, setCategory] = useState('')
  const [selected, setSelected] = useState<Work>()
  const [asset, setAsset] = useState<{ images: Picture[]; initialIndex: number }>()
  const openAsset: SelectPicture = (_image, initialIndex, images) => setAsset({ images, initialIndex })
  const filtered = works.filter(work => !category || work.category === category)
  return <>
    <PageIntro title="我的作品" subtitle="从创意构思到视觉实现，探索 AI 内容创作的更多可能。" />
    <div className="filters" aria-label="作品分类" role="group">
      {[['', '全部作品'], ...categories].map(([key, label]) => <button type="button" key={key}
        aria-pressed={key === category} onClick={() => setCategory(key)}>{label}</button>)}
    </div>
    <div aria-live="polite">
      {filtered.length ? <div className="work-grid video-work-grid">{filtered.map(work => (
        <button className="work-card panel" type="button" key={work.id} onClick={() => setSelected(work)}>
          <div className="work-cover">
            {work.cover ? <img src={media(work.cover)} style={work.coverPosition ? { objectPosition: work.coverPosition } : undefined} alt="" loading="lazy" /> : <Image aria-hidden="true" />}
            {work.video && <span className="play-mark"><Play size={20} aria-hidden="true" /></span>}
          </div>
          <div className="card-copy">
            <span className="meta">{categories.find(([key]) => key === work.category)?.[1]}</span>
            <h2>{work.title}</h2><p>{work.summary}</p>
            {(work.tools?.length || work.duration) ? <p className="small">{[...work.tools ?? [], work.duration].filter(Boolean).join(' · ')}</p> : null}
          </div>
        </button>
      ))}</div> : <p className="empty panel">这个分类的作品资料待补充。</p>}
    </div>
    {selected && <Dialog title={selected.title} onClose={() => { setSelected(undefined); setAsset(undefined) }}>
      {selected.video ? <Video src={selected.video} cover={selected.cover} label={selected.title} /> :
        selected.cover && <img className="full-image" src={media(selected.cover)} alt={selected.title} />}
      <p>{selected.summary}</p>
      {!!selected.tools?.length && <p>制作工具　{selected.tools.join(' · ')}</p>}
      {selected.duration && <p>视频时长　{selected.duration}</p>}
      {selected.creative && <p>{selected.creative}</p>}
      {!!selected.images?.length && <Gallery images={selected.images} onSelect={openAsset} />}
      {!!selected.production?.length && <ProductionDetails sections={selected.production} onSelect={openAsset} />}
    </Dialog>}
    {asset && <AssetDialog {...asset} onClose={() => setAsset(undefined)} />}
  </>
}

export function CasesPage() {
  const [selected, setSelected] = useState<Brand>()
  return <>
    <PageIntro title="品牌设计" />
    <div className="work-grid">
      {brands.map(brand => (
        <button className="work-card brand-card panel" type="button" key={brand.id} onClick={() => setSelected(brand)}>
          <div className="work-cover">
            <img src={media(brand.images[0].src)} alt="" loading="lazy" />
          </div>
          <div className="card-copy"><h2>{brand.title}</h2></div>
        </button>
      ))}
    </div>
    {selected && <Dialog title={selected.title} onClose={() => setSelected(undefined)}>
      <div className="brand-gallery">
        {selected.images.map((image, index) => (
          <div className="brand-image" key={image.src}>
            <img src={media(image.src)} width={image.width} height={image.height}
              style={{
                marginTop: image.trimTop ? `-${100 * image.trimTop / image.width}%` : undefined,
                marginBottom: image.trimBottom ? `-${100 * image.trimBottom / image.width}%` : undefined,
              }}
              alt={selected.title + ' · 图片 ' + (index + 1)} loading={index === 0 ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>
    </Dialog>}
    {cases.length > 0 && <ProductionCases />}
  </>
}

function ProductionCases() {
  const [image, setImage] = useState<Picture>()
  return <>
    <div className="case-list">{cases.map(item => {
      const work = works.find(entry => entry.id === item.workId)
      if (!work) return null
      return <article className="case panel" key={item.workId}>
        {work.cover && <button className="case-cover" type="button" aria-label={'放大查看：' + work.title}
          onClick={() => setImage({ src: work.cover!, alt: work.title })}>
          <img src={media(work.cover)} alt={work.title} />
        </button>}
        <div className="case-copy">
          <h2>{work.title}</h2>
          {item.sections.map(section => <section key={section.title}>
            <h3>{section.title}</h3>
            {section.text && <p>{section.text}</p>}
            {section.document && <details className="production-document">
              <summary>阅读{section.title}</summary>
              <div className="production-text">{section.document}</div>
            </details>}
            {section.script && <details className="case-script">
              <summary>阅读完整剧本</summary>
              <div>{section.script.map((line, index) => <p key={index}>{line}</p>)}</div>
            </details>}
            {section.images && <Gallery images={section.images} onSelect={setImage} />}
            {section.video && <Video src={section.video} label={section.title} />}
          </section>)}
          {work.video && <section><h3>最终成片</h3><Video src={work.video} cover={work.cover} label={work.title} /></section>}
        </div>
      </article>
    })}</div>
    {image && <ImageDialog image={image} onClose={() => setImage(undefined)} />}
  </>
}

const skills = ['AI视频创意策划', '短剧与漫剧制作', '商业广告创意', '视频分镜设计', '人物资产设计',
  '场景资产设计', '道具资产设计', 'AI视频生成', '视频剪辑与后期制作']

const toolIcons: Record<string, string> = {
  PS: 'photoshop.png',
  'Adobe Illustrator': 'illustrator.png',
  'Adobe After Effects': 'after-effects.png',
  即梦: 'jimeng.ico',
  LibTV: 'libtv.png',
  ChatGPT: 'chatgpt.png',
}

export function AboutPage() {
  const tools: string[] = [...profile.productionSoftware, ...profile.aiTools]
  return <>
    <PageIntro title="关于我" subtitle="AIGC 内容制作创意师">
      <p className="about-philosophy">让 AI 成为创意的延伸，让每一个想法都能成为真正的视觉作品。</p>
    </PageIntro>
    <div className="about-grid">
      {profile.workExperience.length > 0 && <section className="panel experience-card">
        <div>
        <h2>工作经历</h2>
        <ul className="experience-list">
          {profile.workExperience.map(({ company, role, period, responsibilities }) => (
            <li key={company}>
              <h3>
                {company}
                <span className="experience-position">
                  <span className="experience-role">{role}</span>
                  <span className="experience-period">{period}</span>
                </span>
              </h3>
              <ul className="experience-responsibilities">
                {responsibilities.map(item => <li key={item}>{item}</li>)}
              </ul>
            </li>
          ))}
        </ul>
        </div>
        {profile.portrait && <img className="profile-portrait" src={media(profile.portrait)} alt="刘帅的肖像" width={800} height={1000} />}
      </section>}
      <section className="panel profile-copy">
        <div>
          <h2>个人简介</h2>
          <p className="meta">刘帅 · AIGC 内容制作创意师</p>
          <p>专注于 AI 视频内容创作与视觉表达，具备从创意策划、剧本分析、分镜设计、人物与场景资产制作，到 AI 视频生成及后期剪辑的内容制作能力。</p>
          <p>善于将创意想法转化为可执行的视觉方案，关注画面表现、角色一致性、镜头语言和最终成片质量。</p>
        </div>
      </section>
      <section className="panel"><h2>专业能力</h2><ul className="tags">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul></section>
      <section className="panel"><h2>工具能力</h2>
        {tools.length ? <ul className="tags tool-tags">{tools.map(tool => {
          const icon = toolIcons[tool]
          return <li key={tool}>{icon ? <img src={media('/media/tool-icons/' + icon)} alt="" width={24} height={24} /> : <AppWindow size={24} aria-hidden="true" />}<span>{tool}</span></li>
        })}</ul> : <p>实际使用的制作工具待补充。</p>}
      </section>

    </div>
  </>
}

function CopyContact({ value, label, href }: { value: string; label: string; href: string }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('已复制')
    } catch {
      setStatus('复制失败，请手动复制')
    }
  }

  return <div className="contact-value">
    <a href={href}>{value}</a>
    <button className="copy-contact" type="button" aria-label={'复制' + label} onClick={copy}>复制</button>
    <span className="copy-status" role="status">{status}</span>
  </div>
}

export function ContactPage() {
  return <>
    <PageIntro title="等待您的联系" subtitle="如果你对我的作品感兴趣，欢迎与我联系。" />
    {(contact.phone || contact.email) && <dl className="contact-card panel">
        {contact.phone && <div><dt>联系电话</dt><dd><CopyContact value={contact.phone} label="手机号" href={'tel:' + contact.phone} /></dd></div>}
        {contact.email && <div><dt>电子邮箱</dt><dd><CopyContact value={contact.email} label="邮箱" href={'mailto:' + contact.email} /></dd></div>}
    </dl>}
  </>
}
