/**
 * Interface : page d'accueil, clavier, chevalet, dessin du pendu, fin de partie.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const RANGEES_AZERTY = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN']

const el = {
  accueil: document.getElementById('accueil'),
  jeu: document.getElementById('jeu'),
  formulaire: document.getElementById('form-partie'),
  clavier: document.getElementById('clavier'),
  mot: document.getElementById('mot'),
  message: document.getElementById('message'),
  erreurs: document.getElementById('erreurs'),
  pastilles: document.getElementById('pastilles'),
  pendu: document.getElementById('pendu'),
  etapes: document.querySelectorAll('#pendu .etape'),
  fin: document.getElementById('fin'),
  finTitre: document.getElementById('fin-titre'),
  finMot: document.getElementById('fin-mot'),
  finTexte: document.getElementById('fin-texte'),
}

let partie = null
let longueur = 6

/* ---------- Navigation entre les écrans ---------- */
function afficherAccueil() {
  if (el.fin.open) el.fin.close()
  el.jeu.hidden = true
  el.accueil.hidden = false
  el.formulaire.querySelector('input:checked').focus()
}

function demarrer(n = longueur) {
  longueur = n
  partie = new Partie(motAleatoire(longueur))
  if (el.fin.open) el.fin.close()
  el.accueil.hidden = true
  el.jeu.hidden = false
  el.pendu.classList.remove('perdu', 'gagne')
  creerChevalet()
  majClavier()
  majPendu()
  afficherMessage(`Un mot de ${longueur} lettres. À vous de jouer !`)
}

/* ---------- Clavier AZERTY ---------- */
function creerClavier() {
  for (const rangee of RANGEES_AZERTY) {
    const ligne = document.createElement('div')
    ligne.className = 'rangee'
    for (const lettre of rangee) {
      const touche = document.createElement('button')
      touche.type = 'button'
      touche.className = 'tuile touche'
      touche.textContent = lettre
      touche.dataset.lettre = lettre
      touche.addEventListener('click', () => jouer(lettre))
      ligne.append(touche)
    }
    el.clavier.append(ligne)
  }
}

function majClavier() {
  for (const touche of el.clavier.querySelectorAll('.touche')) {
    const lettre = touche.dataset.lettre
    const jouee = partie.lettresJouees.has(lettre)
    touche.classList.toggle('bonne', jouee && partie.mot.includes(lettre))
    touche.classList.toggle('fausse', jouee && !partie.mot.includes(lettre))
    touche.disabled = jouee || partie.estTerminee()
  }
}

/* ---------- Chevalet (le mot à trouver) ---------- */
function creerChevalet() {
  el.mot.replaceChildren()
  for (let i = 0; i < partie.mot.length; i++) {
    const emplacement = document.createElement('div')
    emplacement.className = 'emplacement'
    el.mot.append(emplacement)
  }
}

function majChevalet() {
  const lettres = partie.motAffiche()
  el.mot.querySelectorAll('.emplacement').forEach((emplacement, i) => {
    if (lettres[i] && !emplacement.firstChild) {
      const tuile = document.createElement('span')
      tuile.className = 'tuile revelee'
      tuile.textContent = lettres[i]
      emplacement.append(tuile)
    }
  })
}

/* ---------- Pendu ---------- */
function majPendu() {
  const erreurs = partie.erreurs
  el.etapes.forEach((etape, i) => etape.classList.toggle('visible', i < erreurs))
  el.pastilles.replaceChildren(
    ...Array.from({ length: ERREURS_MAX }, (_, i) => {
      const p = document.createElement('span')
      p.className = i < erreurs ? 'pastille perdue' : 'pastille'
      return p
    })
  )
  const restantes = ERREURS_MAX - erreurs
  el.erreurs.textContent = restantes > 1 ? `${restantes} essais restants` : restantes === 1 ? 'Dernier essai !' : 'Plus d’essai'
}

/* ---------- Déroulement ---------- */
function jouer(lettre) {
  if (!partie || el.jeu.hidden || el.fin.open) return
  const resultat = partie.jouer(lettre)
  if (resultat === 'deja' || resultat === 'fini') return

  majClavier()
  majChevalet()
  majPendu()

  if (resultat === 'mauvaise') {
    secouer(el.pendu)
    afficherMessage(`Pas de ${lettre} dans ce mot.`)
  } else {
    const n = [...partie.mot].filter(l => l === lettre).length
    afficherMessage(n > 1 ? `${n} ${lettre} trouvés !` : `Bien vu, il y a un ${lettre}.`)
  }

  if (partie.estTerminee()) setTimeout(finDePartie, 600)
}

function finDePartie() {
  const gagne = partie.estGagnee()
  el.pendu.classList.add(gagne ? 'gagne' : 'perdu')
  el.finTitre.textContent = gagne ? 'Gagné !' : 'Perdu…'
  el.finTexte.textContent = gagne
    ? (partie.erreurs === 0 ? "Sans aucune erreur, chapeau !" : `Trouvé avec ${partie.erreurs} erreur${partie.erreurs > 1 ? "s" : ""}.`)
    : 'Le bonhomme est pendu. Voici le mot qu’il fallait trouver.'
  el.finMot.replaceChildren(...[...partie.mot].map(l => {
    const t = document.createElement('span')
    t.className = 'tuile'
    t.textContent = l
    return t
  }))
  el.fin.className = gagne ? 'gagne' : 'perdu'
  el.fin.showModal()
  if (gagne) {
    lancerConfettis(document.getElementById('confettis'))
    jouerSonVictoire()
  }
}

function afficherMessage(texte) {
  el.message.textContent = texte
}

function secouer(element) {
  element.classList.remove('secousse')
  void element.offsetWidth // relance l'animation
  element.classList.add('secousse')
}

/* ---------- Événements ---------- */
el.formulaire.addEventListener('submit', event => {
  event.preventDefault()
  demarrer(Number(new FormData(el.formulaire).get('longueur')))
})

document.getElementById('nouvelle-partie').addEventListener('click', afficherAccueil)
document.getElementById('retour-accueil').addEventListener('click', afficherAccueil)
document.getElementById('rejouer').addEventListener('click', () => demarrer())
document.getElementById('changer').addEventListener('click', afficherAccueil)

/* Clavier physique */
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const lettre = normaliser(event.key)
  if (lettre.length === 1 && ALPHABET.includes(lettre)) jouer(lettre)
})

/* ---------- Initialisation ---------- */
creerClavier()
