/**
 * Sons du jeu, générés par le navigateur avec la Web Audio API (aucun fichier audio).
 * Plusieurs sons de victoire au choix, un son de défaite, et la possibilité de couper le son.
 * Le choix est mémorisé dans le navigateur (localStorage).
 */
const SONS_VICTOIRE = {
  fete: 'Feu d’artifice',
  arcade: 'Arcade',
  fanfare: 'Fanfare',
  bravo: 'Applaudissements',
}

const reglagesSon = {
  victoire: localStorage.getItem('pendu-son') in SONS_VICTOIRE ? localStorage.getItem('pendu-son') : 'fete',
  muet: localStorage.getItem('pendu-muet') === 'oui',
}

function choisirSonVictoire(nom) {
  reglagesSon.victoire = nom
  localStorage.setItem('pendu-son', nom)
}

function couperSon(muet) {
  reglagesSon.muet = muet
  localStorage.setItem('pendu-muet', muet ? 'oui' : 'non')
}

/* ---------- Outils audio ---------- */
let contexteAudio = null
let sortie = null
let bufferBruit = null

function preparerAudio() {
  const AudioContexte = window.AudioContext || window.webkitAudioContext
  if (!AudioContexte) return false
  if (!contexteAudio) {
    contexteAudio = new AudioContexte()
    // Un compresseur évite que les sons superposés saturent
    sortie = contexteAudio.createDynamicsCompressor()
    sortie.connect(contexteAudio.destination)
    // 2 secondes de bruit blanc, réutilisées pour les explosions et les applaudissements
    bufferBruit = contexteAudio.createBuffer(1, contexteAudio.sampleRate * 2, contexteAudio.sampleRate)
    const donnees = bufferBruit.getChannelData(0)
    for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1
  }
  if (contexteAudio.state === 'suspended') contexteAudio.resume()
  return true
}

/** Une note : fréquence (Hz), début et durée (s), volume, forme d'onde */
function note(frequence, debut, duree, volume = 0.18, forme = 'triangle', glisseVers = null) {
  const osc = contexteAudio.createOscillator()
  const gain = contexteAudio.createGain()
  osc.type = forme
  osc.frequency.setValueAtTime(frequence, debut)
  if (glisseVers) osc.frequency.exponentialRampToValueAtTime(glisseVers, debut + duree)
  gain.gain.setValueAtTime(0, debut)
  gain.gain.linearRampToValueAtTime(volume, debut + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.001, debut + duree)
  osc.connect(gain).connect(sortie)
  osc.start(debut)
  osc.stop(debut + duree + 0.05)
}

/** Un souffle de bruit filtré : explosion, claquement de mains, foule... */
function bruit(debut, duree, volume, frequenceFiltre, typeFiltre = 'bandpass', q = 1) {
  const source = contexteAudio.createBufferSource()
  source.buffer = bufferBruit
  const filtre = contexteAudio.createBiquadFilter()
  filtre.type = typeFiltre
  filtre.frequency.value = frequenceFiltre
  filtre.Q.value = q
  const gain = contexteAudio.createGain()
  gain.gain.setValueAtTime(volume, debut)
  gain.gain.exponentialRampToValueAtTime(0.001, debut + duree)
  source.connect(filtre).connect(gain).connect(sortie)
  source.start(debut, Math.random() * 1.5)
  source.stop(debut + duree + 0.05)
}

/* ---------- Les éléments sonores ---------- */
function fusee(t) {
  // Le sifflement qui monte, puis le BOUM et les crépitements
  note(500 + Math.random() * 300, t, 0.55, 0.06, 'sine', 2200 + Math.random() * 800)
  bruit(t + 0.55, 0.9, 0.9, 180, 'lowpass')
  bruit(t + 0.55, 0.35, 0.5, 1200, 'bandpass', 0.7)
  for (let i = 0; i < 10; i++) {
    bruit(t + 0.7 + Math.random() * 0.8, 0.04, 0.25, 4000 + Math.random() * 3000, 'highpass')
  }
}

function applaudissements(t, duree = 2.4, densite = 70) {
  // La rumeur de la foule...
  const foule = contexteAudio.createBufferSource()
  foule.buffer = bufferBruit
  foule.loop = true
  const filtre = contexteAudio.createBiquadFilter()
  filtre.type = 'bandpass'
  filtre.frequency.value = 1800
  filtre.Q.value = 0.6
  const gain = contexteAudio.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.25, t + 0.3)
  gain.gain.linearRampToValueAtTime(0.18, t + duree - 0.6)
  gain.gain.linearRampToValueAtTime(0, t + duree)
  foule.connect(filtre).connect(gain).connect(sortie)
  foule.start(t)
  foule.stop(t + duree)
  // ...et des dizaines de mains qui claquent
  for (let i = 0; i < densite; i++) {
    const instant = t + Math.random() * (duree - 0.4)
    bruit(instant, 0.05, 0.35 + Math.random() * 0.3, 1000 + Math.random() * 1500, 'bandpass', 1.5)
  }
}

function sifflet(t) {
  // « Wouhou ! » : deux sifflements qui montent
  note(1200, t, 0.25, 0.08, 'sine', 2400)
  note(1400, t + 0.3, 0.45, 0.08, 'sine', 2800)
}

/* ---------- Sons de victoire ---------- */
const JOUEURS_VICTOIRE = {
  // Feux d'artifice + fanfare + foule en délire
  fete(t) {
    fusee(t)
    fusee(t + 0.35)
    fusee(t + 0.8)
    const arpege = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    arpege.forEach((f, i) => note(f, t + 1.45 + i * 0.08, 0.4, 0.14, 'square'))
    ;[523.25, 659.25, 783.99, 1046.5].forEach(f => note(f, t + 1.9, 1.3, 0.08, 'sawtooth'))
    note(130.81, t + 1.9, 1.3, 0.25, 'sine')
    applaudissements(t + 1.6, 3)
    sifflet(t + 2.3)
  },

  // Jeu vidéo rétro : pièce, montée rapide, petit jingle 8 bits
  arcade(t) {
    note(988, t, 0.08, 0.12, 'square')
    note(1319, t + 0.08, 0.4, 0.12, 'square')
    const montee = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568]
    montee.forEach((f, i) => note(f, t + 0.5 + i * 0.04, 0.07, 0.1, 'square'))
    const jingle = [[784, 0.15], [1047, 0.15], [1319, 0.15], [1568, 0.3], [1319, 0.15], [1568, 0.6]]
    let d = t + 1.05
    for (const [f, duree] of jingle) {
      note(f, d, duree, 0.12, 'square')
      note(f / 2, d, duree, 0.08, 'triangle')
      d += duree
    }
  },

  // Appel de trompettes : ta-ta-ta-taaaa
  fanfare(t) {
    const melodie = [[392, 0.12], [392, 0.12], [392, 0.12], [523.25, 0.5], [0, 0.1], [440, 0.15], [523.25, 0.15], [659.25, 1.2]]
    let d = t
    for (const [f, duree] of melodie) {
      if (f) {
        note(f, d, duree + 0.1, 0.16, 'sawtooth')
        note(f * 1.5, d, duree + 0.1, 0.05, 'sawtooth') // la quinte, pour un son plus cuivré
      }
      d += duree
    }
    note(130.81, t + 0.86, 1.6, 0.2, 'sine')
    bruit(t + 0.36, 0.6, 0.4, 120, 'lowpass') // coup de timbale
  },

  // Une salle qui applaudit et siffle
  bravo(t) {
    applaudissements(t, 3.2, 110)
    sifflet(t + 0.6)
    sifflet(t + 1.6)
  },
}

function jouerSonVictoire(nom = reglagesSon.victoire, forcer = false) {
  if ((reglagesSon.muet && !forcer) || !preparerAudio()) return
  JOUEURS_VICTOIRE[nom](contexteAudio.currentTime + 0.05)
}

/** Trombone triste : wouah wouah wouah wouaaaah */
function jouerSonDefaite() {
  if (reglagesSon.muet || !preparerAudio()) return
  const t = contexteAudio.currentTime + 0.05
  const notes = [[293.66, 0.38], [277.18, 0.38], [261.63, 0.38], [246.94, 1.3]]
  let d = t
  for (const [f, duree] of notes) {
    note(f, d, duree, 0.2, 'sawtooth', f * 0.97)
    note(f / 2, d, duree, 0.12, 'triangle')
    d += duree + 0.05
  }
}

/** Petits sons discrets pour chaque lettre jouée */
function jouerSonLettre(bonne) {
  if (reglagesSon.muet || !preparerAudio()) return
  const t = contexteAudio.currentTime
  if (bonne) {
    note(880, t, 0.12, 0.08, 'sine')
    note(1320, t + 0.06, 0.15, 0.06, 'sine')
  } else {
    note(180, t, 0.2, 0.15, 'triangle', 110)
  }
}
