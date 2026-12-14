/**
 * Petite fanfare de victoire, jouée par le navigateur avec la Web Audio API.
 * Aucun fichier audio : les notes sont générées directement.
 */
let contexteAudio = null

function jouerNote(frequence, debut, duree, volume = 0.18, forme = 'triangle') {
  const oscillateur = contexteAudio.createOscillator()
  const gain = contexteAudio.createGain()
  oscillateur.type = forme
  oscillateur.frequency.value = frequence

  // Attaque rapide puis extinction douce, pour un son de carillon
  gain.gain.setValueAtTime(0, debut)
  gain.gain.linearRampToValueAtTime(volume, debut + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, debut + duree)

  oscillateur.connect(gain).connect(contexteAudio.destination)
  oscillateur.start(debut)
  oscillateur.stop(debut + duree + 0.05)
}

function jouerSonVictoire() {
  const AudioContexte = window.AudioContext || window.webkitAudioContext
  if (!AudioContexte) return
  contexteAudio ??= new AudioContexte()
  if (contexteAudio.state === 'suspended') contexteAudio.resume()

  const t = contexteAudio.currentTime + 0.05
  // Arpège montant en do majeur (do, mi, sol, do aigu)...
  const arpege = [523.25, 659.25, 783.99, 1046.5]
  arpege.forEach((f, i) => jouerNote(f, t + i * 0.11, 0.35))
  // ...puis un accord final tenu, avec une octave en dessous pour la rondeur
  ;[523.25, 659.25, 783.99, 1046.5].forEach(f => jouerNote(f, t + 0.5, 1.4, 0.12))
  jouerNote(261.63, t + 0.5, 1.4, 0.12, 'sine')
  // Quelques notes aiguës qui scintillent avec les confettis
  ;[2093, 2637, 3136].forEach((f, i) => jouerNote(f, t + 0.65 + i * 0.09, 0.25, 0.05, 'sine'))
}
