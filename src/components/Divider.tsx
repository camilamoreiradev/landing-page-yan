import styles from './Divider.module.css'

// Bordas serrilhadas do protótipo: "a" sobe para as seções com fundo bg2, "b" para as com fundo bg.
const PATHS = {
  bg2: 'M0,60 L0,24 L70,32 L140,14 L230,30 L310,10 L400,28 L480,16 L570,32 L660,12 L750,26 L840,8 L930,28 L1020,14 L1110,30 L1200,12 L1290,26 L1370,10 L1440,22 L1440,60 Z',
  bg: 'M0,60 L0,18 L90,28 L170,10 L260,26 L350,14 L440,30 L520,12 L610,24 L700,8 L790,28 L880,16 L970,30 L1060,10 L1150,24 L1240,14 L1330,28 L1440,12 L1440,60 Z',
} as const

/** Borda serrilhada no topo da seção, pintada com o fundo da própria seção. */
export function Divider({ tone }: { tone: 'bg' | 'bg2' }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className={styles.divider}>
      <path d={PATHS[tone]} className={styles[tone]} />
    </svg>
  )
}
