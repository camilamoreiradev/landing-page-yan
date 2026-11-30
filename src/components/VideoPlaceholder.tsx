import { VIDEO_URL } from '../config'
import { PlayIcon } from './icons'
import styles from './VideoPlaceholder.module.css'

interface VideoPlaceholderProps {
  /** Texto da etiqueta no canto, ex.: "Vídeo de apresentação" */
  label: string
  /** Nome acessível do link */
  ariaLabel: string
  size: 'lg' | 'md' | 'sm'
  /** Fundo provisório até entrar o vídeo real */
  gradient: string
}

const ICON_SIZE = { lg: 30, md: 26, sm: 20 } as const

/** Preenche o contêiner pai (que define proporção e borda). O pai precisa da classe `vid` para o hover. */
export function VideoPlaceholder({ label, ariaLabel, size, gradient }: VideoPlaceholderProps) {
  return (
    <a href={VIDEO_URL} aria-label={ariaLabel} className={styles.link}>
      <div className={styles.bg} style={{ background: gradient }} />
      <div className={styles.center}>
        <span className={`${styles.play} ${styles[size]}`}>
          <PlayIcon size={ICON_SIZE[size]} />
        </span>
      </div>
      {size !== 'sm' && <span className={`${styles.tag} ${styles[`tag-${size}`]}`}>[ {label} ]</span>}
    </a>
  )
}
