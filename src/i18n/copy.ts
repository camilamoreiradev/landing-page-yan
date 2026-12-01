// Textos copiados literalmente do protótipo (docs/referencia/Main.dc.html).
export const LANGS = ['pt', 'en', 'es'] as const
export type Lang = (typeof LANGS)[number]

export const HTML_LANG: Record<Lang, string> = { pt: 'pt-BR', en: 'en', es: 'es' }

/** Nome de cada idioma na própria língua (para leitores de tela) */
export const LANG_NAMES: Record<Lang, string> = { pt: 'Português', en: 'English', es: 'Español' }

export interface Module {
  title: string
  video: string
  items: string[]
}

export interface Faq {
  q: string
  a: string
}

export interface Copy {
  closeMini: string
  moveMini: string
  themeToLight: string
  themeToDark: string
  ratingLabel: string
  playHero: string
  unmute: string
  heroVideo: string
  tagline: string
  cta: string
  safe: string
  contentTitle: string
  demoVideo: string
  playDemo: string
  faqTitle: string
  reviewsTitle: string
  studentName: string
  finalTitle: string
  finalSub: string
  footer: string
  langLabel: string
  modules: Module[]
  faqs: Faq[]
  reviews: string[]
}

export const COPY: Record<Lang, Copy> = {
  pt: {
    closeMini: 'Fechar mini player',
    moveMini: 'Arraste para mover o vídeo',
    themeToLight: 'Ativar tema claro',
    themeToDark: 'Ativar tema escuro',
    ratingLabel: '5 de 5 estrelas',
    playHero: 'Assistir vídeo de apresentação',
    unmute: 'Ativar som',
    heroVideo: 'Vídeo de apresentação',
    tagline: 'Pense menos, aprenda mais.',
    cta: 'Adquira já',
    safe: 'Compra segura via Kiwify · Acesso imediato após a confirmação',
    contentTitle: 'Conteúdo',
    demoVideo: 'Vídeo de demonstração',
    playDemo: 'Assistir vídeo de demonstração',
    faqTitle: 'Perguntas frequentes',
    reviewsTitle: 'Avaliações',
    studentName: 'Nome do aluno',
    finalTitle: 'Treine com mais estratégia',
    finalSub: 'Menos força, mais técnica. Comece hoje.',
    footer: 'Todos os direitos reservados.',
    langLabel: 'Idioma',
    modules: [
      { title: 'Passagem', video: 'Prévia — Passagem', items: ['Base', 'Abertura', 'Passagem', 'Estabilização'] },
      { title: 'Guarda', video: 'Prévia — Guarda', items: ['Retenção', 'Transição', 'Raspagem', 'Como subir pós-raspagem'] },
    ],
    faqs: [
      {
        q: 'Preciso ser faixa-preta para fazer o curso?',
        a: 'Não. O curso é indicado para todas as graduações, do iniciante ao avançado, com uma didática simples e direta.',
      },
      { q: 'Por quanto tempo terei acesso?', a: 'Você terá acesso vitalício ao curso, podendo assistir quantas vezes quiser.' },
      {
        q: 'Como recebo o acesso?',
        a: 'Após a confirmação do pagamento na Kiwify, você recebe os dados de acesso no seu e-mail.',
      },
    ],
    reviews: [
      'Curso muito bom, explica de forma simples e direta.',
      'Finalmente entendi a conexão das posições.',
      'Didática excelente, recomendo demais.',
    ],
  },
  en: {
    closeMini: 'Close mini player',
    moveMini: 'Drag to move the video',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    ratingLabel: '5 out of 5 stars',
    playHero: 'Watch intro video',
    unmute: 'Turn sound on',
    heroVideo: 'Intro video',
    tagline: 'Think less, learn more.',
    cta: 'Get it now',
    safe: 'Secure checkout via Kiwify · Instant access after confirmation',
    contentTitle: 'Content',
    demoVideo: 'Demo video',
    playDemo: 'Watch demo video',
    faqTitle: 'FAQ',
    reviewsTitle: 'Reviews',
    studentName: 'Student name',
    finalTitle: 'Train with more strategy',
    finalSub: 'Less strength, more technique. Start today.',
    footer: 'All rights reserved.',
    langLabel: 'Language',
    modules: [
      { title: 'Passing', video: 'Preview — Passing', items: ['Base', 'Opening', 'Passing', 'Stabilization'] },
      { title: 'Guard', video: 'Preview — Guard', items: ['Retention', 'Transition', 'Sweeps', 'Coming up after the sweep'] },
    ],
    faqs: [
      {
        q: 'Do I need to be a black belt?',
        a: 'No. The course is for every belt, from beginner to advanced, with simple and direct teaching.',
      },
      { q: 'How long will I have access?', a: 'You get lifetime access and can watch as many times as you want.' },
      { q: 'How do I get access?', a: 'Once your payment is confirmed on Kiwify, your login details are sent to your email.' },
    ],
    reviews: [
      'Great course, explains things simply and directly.',
      'I finally understood how the positions connect.',
      'Excellent teaching, highly recommend.',
    ],
  },
  es: {
    closeMini: 'Cerrar mini reproductor',
    moveMini: 'Arrastra para mover el video',
    themeToLight: 'Activar tema claro',
    themeToDark: 'Activar tema oscuro',
    ratingLabel: '5 de 5 estrellas',
    playHero: 'Ver video de presentación',
    unmute: 'Activar sonido',
    heroVideo: 'Video de presentación',
    tagline: 'Piensa menos, aprende más.',
    cta: 'Adquiérelo ya',
    safe: 'Compra segura vía Kiwify · Acceso inmediato tras la confirmación',
    contentTitle: 'Contenido',
    demoVideo: 'Video de demostración',
    playDemo: 'Ver video de demostración',
    faqTitle: 'Preguntas frecuentes',
    reviewsTitle: 'Opiniones',
    studentName: 'Nombre del alumno',
    finalTitle: 'Entrena con más estrategia',
    finalSub: 'Menos fuerza, más técnica. Empieza hoy.',
    footer: 'Todos los derechos reservados.',
    langLabel: 'Idioma',
    modules: [
      { title: 'Pasaje', video: 'Avance — Pasaje', items: ['Base', 'Apertura', 'Pasaje', 'Estabilización'] },
      { title: 'Guardia', video: 'Avance — Guardia', items: ['Retención', 'Transición', 'Barrida', 'Cómo subir tras la barrida'] },
    ],
    faqs: [
      {
        q: '¿Necesito ser cinturón negro?',
        a: 'No. El curso es para todas las graduaciones, del principiante al avanzado, con una didáctica simple y directa.',
      },
      { q: '¿Por cuánto tiempo tendré acceso?', a: 'Tendrás acceso de por vida y podrás verlo cuantas veces quieras.' },
      { q: '¿Cómo recibo el acceso?', a: 'Tras confirmar el pago en Kiwify, recibirás los datos de acceso en tu correo.' },
    ],
    reviews: [
      'Muy buen curso, explica de forma simple y directa.',
      'Por fin entendí la conexión entre las posiciones.',
      'Didáctica excelente, lo recomiendo mucho.',
    ],
  },
}
