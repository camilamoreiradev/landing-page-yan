/**
 * Converte o link de compartilhar de um vídeo (Google Drive, YouTube ou Vimeo) no endereço
 * do player que pode ser embutido na página. Devolve null para marcadores ou links não suportados.
 */
export function toEmbedUrl(link: string): string | null {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\./, '')

  if (host === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get('id')
    return id ? `https://drive.google.com/file/d/${id}/preview` : null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : (url.searchParams.get('v') ?? url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)?.[1])
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : null
  }

  if (host === 'vimeo.com') {
    // vimeo.com/123 (público) ou vimeo.com/123/abcdef (não listado, com hash)
    const [, id, hash] = url.pathname.match(/^\/(\d+)(?:\/(\w+))?/) ?? []
    if (!id) return null
    return `https://player.vimeo.com/video/${id}?autoplay=1${hash ? `&h=${hash}` : ''}`
  }

  return null
}

/**
 * Largura mínima em que o player precisa ser desenhado. O player do Google Drive, abaixo de ~400px,
 * troca para um layout com faixa preta em cima e não encolhe o vídeo (corta embaixo e dos lados).
 */
export function embedMinWidth(link: string): number {
  return toEmbedUrl(link)?.startsWith('https://drive.google.com/') ? 640 : 0
}

/**
 * Para quadros menores que `minWidth`: desenha o player no tamanho mínimo (mesma proporção do quadro)
 * e devolve a escala para reduzi-lo visualmente. null = usar o tamanho do próprio quadro.
 */
export function frameLayout(width: number, height: number, minWidth: number) {
  if (width <= 0 || height <= 0 || width >= minWidth) return null
  const scale = width / minWidth
  return { width: minWidth, height: height / scale, scale }
}
