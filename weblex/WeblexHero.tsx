import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { href } from './routes'

const videoUrl = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260221_085953_8463b46e-ba85-4bb7-912a-1feaf346e970.mp4'

export function MeteorBackground() {
  return <video className="meteor-background" src={videoUrl} autoPlay loop muted playsInline aria-hidden="true" />
}

export function HomeHero() {
  return (
    <main className="hero relative flex flex-col items-center justify-end px-5 text-foreground">
      <div className="hero-copy flex w-full flex-col items-center text-center">
        <h1 className="hero-title font-medium tracking-tight">让创意突破想象<br />让 AI 创造更多可能</h1>
        <p className="hero-role">AIGC 内容制作创意师 · 刘帅个人作品集</p>
        <p className="hero-focus">AI短剧 / 商业广告 / 视觉创作 / 创意视频</p>
        <div className="hero-actions flex flex-wrap justify-center gap-3">
          <a href={href('works')} className="pill pill-primary"><ArrowUpRight size={20} aria-hidden="true" /> 探索我的作品</a>
          <a href={href('about')} className="pill pill-secondary">了解我</a>
        </div>
      </div>
    </main>
  )
}


