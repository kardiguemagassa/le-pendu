/**
 * Logique du jeu, sans aucun accès au DOM (testable avec Node).
 * Remplace game.js + la partie "règles" de appPendu.js.
 */
const ERREURS_MAX = 6

class Partie {
  constructor(motMystere) {
    this.mot = motMystere
    this.lettresJouees = new Set()
    this.erreurs = 0
  }

  /** Joue une lettre. Retourne "deja", "bonne", "mauvaise" ou "fini". */
  jouer(lettre) {
    if (this.estTerminee()) return 'fini'
    if (this.lettresJouees.has(lettre)) return 'deja'
    this.lettresJouees.add(lettre)
    if (this.mot.includes(lettre)) return 'bonne'
    this.erreurs++
    return 'mauvaise'
  }

  /** Le mot avec null pour les lettres pas encore trouvées */
  motAffiche() {
    return [...this.mot].map(l => (this.lettresJouees.has(l) ? l : null))
  }

  estGagnee() {
    return [...this.mot].every(l => this.lettresJouees.has(l))
  }

  estPerdue() {
    return this.erreurs >= ERREURS_MAX
  }

  estTerminee() {
    return this.estGagnee() || this.estPerdue()
  }
}

if (typeof module !== 'undefined') module.exports = { Partie, ERREURS_MAX }
