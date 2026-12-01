import { describe, expect, it } from 'vitest'
import { embedMinWidth, frameLayout, toEmbedUrl } from './video'

describe('embedMinWidth', () => {
  // abaixo de ~400px o player do Drive põe uma faixa preta em cima e corta o vídeo embaixo
  it('Drive precisa ser desenhado com pelo menos 640px', () => {
    expect(embedMinWidth('https://drive.google.com/file/d/abc/view')).toBe(640)
  })

  it('YouTube e Vimeo se ajustam sozinhos', () => {
    expect(embedMinWidth('https://youtu.be/dQw4w9WgXcQ')).toBe(0)
    expect(embedMinWidth('https://vimeo.com/76979871')).toBe(0)
  })
})

describe('frameLayout', () => {
  it('quadro menor que o mínimo: desenha no mínimo e reduz na escala certa', () => {
    const layout = frameLayout(320, 180, 640)!
    expect(layout.width).toBe(640)
    expect(layout.height).toBe(360)
    expect(layout.scale).toBe(0.5)
  })

  it('quadro do tamanho mínimo ou maior: usa o tamanho do quadro', () => {
    expect(frameLayout(978, 550, 640)).toBeNull()
    expect(frameLayout(640, 360, 640)).toBeNull()
  })

  it('sem medida (ainda não desenhado) ou sem mínimo: usa o tamanho do quadro', () => {
    expect(frameLayout(0, 0, 640)).toBeNull()
    expect(frameLayout(320, 180, 0)).toBeNull()
  })
})

describe('toEmbedUrl', () => {
  it('Google Drive (link de compartilhar) vira o player /preview', () => {
    expect(toEmbedUrl('https://drive.google.com/file/d/1AkgInABJNCmP9aCNddh5LdBJFtkDv6KW/view?usp=sharing')).toBe(
      'https://drive.google.com/file/d/1AkgInABJNCmP9aCNddh5LdBJFtkDv6KW/preview',
    )
  })

  it('Google Drive no formato open?id=', () => {
    expect(toEmbedUrl('https://drive.google.com/open?id=abc_DEF-123')).toBe('https://drive.google.com/file/d/abc_DEF-123/preview')
  })

  it('YouTube (watch, youtu.be e shorts) vira o player controlável pela API, tocando dentro da página', () => {
    const embed = 'https://www.youtube.com/embed/dQw4w9WgXcQ?enablejsapi=1&playsinline=1&rel=0&controls=0&iv_load_policy=3'
    expect(toEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s')).toBe(embed)
    expect(toEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(embed)
    expect(toEmbedUrl('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe(embed)
    expect(toEmbedUrl('https://youtu.be/31_-1-Ze0RM?si=abc')).toBe(embed.replace('dQw4w9WgXcQ', '31_-1-Ze0RM'))
  })

  it('Vimeo (público e não listado)', () => {
    expect(toEmbedUrl('https://vimeo.com/76979871')).toBe('https://player.vimeo.com/video/76979871?autoplay=1')
    expect(toEmbedUrl('https://vimeo.com/76979871/abc123def')).toBe('https://player.vimeo.com/video/76979871?autoplay=1&h=abc123def')
  })

  it('marcador, vazio ou link de outro site não vira player', () => {
    expect(toEmbedUrl('#video')).toBeNull()
    expect(toEmbedUrl('')).toBeNull()
    expect(toEmbedUrl('[LINK DO VÍDEO]')).toBeNull()
    expect(toEmbedUrl('https://exemplo.com/video.mp4')).toBeNull()
  })
})
