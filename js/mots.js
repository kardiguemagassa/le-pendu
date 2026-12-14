/**
 * Dictionnaire embarqué (remplace l'ancien DICO/liste_francais.txt chargé par XMLHttpRequest).
 * Les accents sont retirés automatiquement par normaliser().
 */
const LISTE_MOTS = `
arbre bijou blanc bleue boite bouche brique cadre calme carte chaise chant chien citron clown cochon coeur
colle corde coton coude crabe dame danse dent doigt douce drap eau ecole epice etoile fable farine femme fenetre
fleur foret fraise froid fruit fusee galop gant gare gateau genou girafe glace gomme gorge goutte grain
grenier grotte guitare hibou hiver homme huile image jardin jaune jeudi joie jouet journal juge jupe
lampe lapin laver lettre levre lion litre livre loup lune lundi lutin madame maison malle manche manteau
marche mardi marron matin melon menton miel miroir moulin mouton musique nappe neige nuage oiseau olive
ombre oncle orange oreille ortie ours page paille pain panier papier parc pardon parole pate pelle pendu
perle petit phare piano pierre pigeon plage plante pluie plume poche poire pomme pont porte poule prune
puce pull quai radis raisin renard requin rideau riviere robe rocher rose roue rouge ruche sable sac salade
sapin savon secret serpent singe soleil sorciere soupe sucre table tapis tasse terre tigre tomate tortue
train tresor tulipe usine vache valise velo vent verre veste viande village violon voile voiture wagon zebre
abeille aiguille ananas balcon banane bateau biscuit bougie bouteille cactus camion canard carotte cerise
chapeau chateau chemise ciseaux citrouille couteau crayon dauphin dragon echelle elephant fantome fourmi
fromage gilet hamac horloge kiwi lavabo lezard licorne lunette marteau mouche nuit ordinateur palmier
papillon parapluie pinceau pingouin pirate poisson poivron pyjama renne sardine squelette tambour toupie
trompette vampire volcan yaourt
armoire cerceau poussin tableau lumière cuisine dessert feuille cartouche manège lézard ballon
aquarium assiette biscotte bracelet brouette cartable chausson cheminée chocolat escalier escargot hérisson
mouchoir pantalon pastèque sandwich toboggan triangle tracteur trottoir vacances dimanche costume
`

/** Retire les accents et met en majuscules : "fenêtre" -> "FENETRE" */
function normaliser(mot) {
  return mot.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
}

const DICTIONNAIRE = [...new Set(
  LISTE_MOTS.split(/\s+/).filter(Boolean).map(normaliser)
)].filter(mot => /^[A-Z]+$/.test(mot))

/** Équivalent de filterDico_3(len) + creerMotMystere() de la version 2022 */
function motAleatoire(longueur, dico = DICTIONNAIRE) {
  const candidats = dico.filter(mot => mot.length === longueur)
  if (candidats.length === 0) throw new Error(`Aucun mot de ${longueur} lettres`)
  return candidats[Math.floor(Math.random() * candidats.length)]
}

if (typeof module !== 'undefined') module.exports = { DICTIONNAIRE, motAleatoire, normaliser }
