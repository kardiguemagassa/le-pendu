/**
 * Pluie de confettis en cas de victoire, dessinée sur un <canvas> (sans bibliothèque).
 * Deux canons tirent depuis les coins du bas, puis des confettis tombent du haut.
 */
const COULEURS_CONFETTIS = ['#ff8a1f', '#ffd447', '#8be3a1', '#f6f3ea', '#ff5a5f', '#5ec8ff', '#c38bff']
let tirageConfettis = 0 // empêche deux animations de se superposer

function lancerConfettis(canvas, duree = 5000) {
  const tirage = ++tirageConfettis
  const ctx = canvas.getContext('2d')
  const ratio = window.devicePixelRatio || 1
  const largeur = window.innerWidth
  const hauteur = window.innerHeight
  canvas.width = largeur * ratio
  canvas.height = hauteur * ratio
  ctx.scale(ratio, ratio)

  // Le canvas passe au premier plan, au-dessus de la fenêtre de fin
  if (canvas.showPopover && !canvas.matches(':popover-open')) canvas.showPopover()

  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const particules = []

  function creer(x, y, angle, vitesse) {
    particules.push({
      x, y,
      vx: Math.cos(angle) * vitesse,
      vy: Math.sin(angle) * vitesse,
      taille: 7 + Math.random() * 9,
      couleur: COULEURS_CONFETTIS[Math.floor(Math.random() * COULEURS_CONFETTIS.length)],
      forme: Math.random() < 0.7 ? 'rectangle' : 'rond',
      rotation: Math.random() * Math.PI * 2,
      vitesseRotation: (Math.random() - 0.5) * 0.3,
      oscillation: Math.random() * Math.PI * 2,
    })
  }

  // Deux canons dans les coins du bas
  function salve(nombre) {
    for (let i = 0; i < nombre; i++) {
      creer(0, hauteur, -Math.PI / 2.7 + (Math.random() - 0.5) * 0.7, 20 + Math.random() * 18)
      creer(largeur, hauteur, -Math.PI + Math.PI / 2.7 + (Math.random() - 0.5) * 0.7, 20 + Math.random() * 18)
    }
  }

  // Pluie depuis le haut de l'écran
  function pluie(nombre) {
    for (let i = 0; i < nombre; i++) {
      creer(Math.random() * largeur, -20 - Math.random() * hauteur * 0.5, Math.PI / 2, 2 + Math.random() * 3)
    }
  }

  if (reduit) {
    pluie(80)
  } else {
    salve(160)
    setTimeout(() => salve(120), 350)
    setTimeout(() => pluie(250), 700)
  }

  const debut = performance.now()

  function image(maintenant) {
    if (tirage !== tirageConfettis) return
    const ecoule = maintenant - debut
    ctx.clearRect(0, 0, largeur, hauteur)

    for (const p of particules) {
      p.vy += 0.32                 // gravité
      p.vx *= 0.99                // frottement de l'air
      p.vy *= 0.99
      p.oscillation += 0.08
      p.x += p.vx + Math.sin(p.oscillation) * 0.8
      p.y += p.vy
      p.rotation += p.vitesseRotation

      // Les confettis s'effacent pendant la dernière seconde
      ctx.globalAlpha = Math.max(0, Math.min(1, (duree - ecoule) / 1000))
      ctx.fillStyle = p.couleur
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      if (p.forme === 'rond') {
        ctx.beginPath()
        ctx.arc(0, 0, p.taille / 3, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // L'écrasement vertical donne l'effet d'un papier qui tourne sur lui-même
        ctx.fillRect(-p.taille / 2, -p.taille / 4 * Math.abs(Math.cos(p.oscillation)), p.taille, p.taille / 2 * Math.abs(Math.cos(p.oscillation)) + 1)
      }
      ctx.restore()
    }

    if (ecoule < duree) {
      requestAnimationFrame(image)
    } else {
      ctx.clearRect(0, 0, largeur, hauteur)
      if (canvas.hidePopover && canvas.matches(':popover-open')) canvas.hidePopover()
    }
  }

  requestAnimationFrame(image)
}
