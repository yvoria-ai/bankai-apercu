/* Contenu du site : n'ajouter que des informations validées par Bankai.
 * Démonstration : assets/demo.js, active seulement avec ?demo dans l'adresse.
 *
 * VISUELS DE MARQUE (dossier assets/visuels/, fichiers fournis ou autorisés par Bankai uniquement)
 *   heroScene.characters : jusqu'à 4 personnages détourés (PNG transparent, 1200 px de haut minimum),
 *     ordre conseillé : One Piece (Luffy), Dragon Ball, Bleach, Pokémon.
 *     {universe: "One Piece", name: "Luffy", image: "banniere-one-piece.png"}
 *     Tant que la liste est vide, la bannière montre la photo réelle du mur de figurines.
 *   closing.image : Goku détouré (PNG transparent, 1400 px de haut minimum), ex. "a-bientot-goku.png",
 *     ou photo d'une figurine officielle de Goku prise en boutique.
 *
 * PRODUITS (news) : {title, licence, category: "manga"|"cartes"|"figurines", image, alt,
 *     price: "CHF 12.90" (facultatif), availability: "disponible"|"stock-limite"|"sur-commande"|"epuise", status: "Nouveau",
 *     language: "FR"|"JP"|"EN"|"DE"|"IT"|"KR"|"CN" (facultatif : étiquette de langue sur la photo)}
 *   image = nom de fichier placé dans assets/products/ (webp, png ou jpg).
 * PRÉCOMMANDES (preorders) : {title, licence, category, brand: "Bandai", reference, release: "AAAA-MM" ou "AAAA-MM-JJ", image, alt, language}
 * ÉVÉNEMENTS (events) : {date: "AAAA-MM-JJ", time: "HH:MM", title, game: "jeu ou univers", price: "CHF 6.–" (prix d'entrée, facultatif),
 *     description, registration: "modalité d'inscription"} ; le titre s'affiche aussi dans la case du jour du calendrier.
 * RENDEZ-VOUS FIXE (weekly) : {weekday: 1 à 7 (3 = mercredi), time: "HH:MM" (facultatif), title, description}
 *   À remplir seulement quand Bankai a confirmé le nom, le jour et l'horaire.
 * HORAIRES EXCEPTIONNELS (hours.closed) : dates de fermeture hors horaires habituels, ex. ["2026-12-25", "2027-01-01"].
 *   Un bandeau « Boutique fermée … » apparaît en haut du site 14 jours avant, et « Horaires spéciaux » sous les horaires
 *   60 jours avant. Les dates qui se suivent (jours habituels de fermeture compris) forment une seule période.
 * CONTACT : email vide = le formulaire prépare la demande pour l'appel (rien n'est envoyé) ;
 *   email rempli = la demande s'ouvre dans la messagerie du visiteur, adressée à Bankai.
 */
window.BANKAI_DATA = {
  // Visuels à valider pour les droits avant la mise en ligne publique : photos officielles Bandai
  // détourées, sources dans assets/visuels/SOURCES.md.
  heroScene: { characters: [
    { universe: 'One Piece', name: 'Luffy', image: 'luffy.webp' },
    { universe: 'Dragon Ball', name: 'Goku', image: 'goku.webp' },
    { universe: 'Bleach', name: 'Ichigo', image: 'ichigo.webp' },
    { universe: 'Pokémon', name: 'Pikachu', image: 'pikachu.webp' }
  ] },
  closing: { image: 'goku-a-bientot.webp', alt: 'Figurine de Goku qui salue' },
  hours: { closed: [] },
  news: [],
  preorders: [],
  events: [],
  weekly: [],
  contact: { email: '' }
};
