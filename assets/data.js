/* Contenu du site : n'ajouter que des informations validées par Bankai.
 * Les exemples de démonstration vivent dans assets/demo.js (actifs seulement avec ?demo dans l'adresse).
 *
 * Produit (news, products) : {title, category: "manga"|"cartes"|"figurines", image, alt, status, reference, description}
 *   image = nom de fichier placé dans assets/products/ (webp, png ou jpg).
 * Précommande (preorders) : {title, category, brand, release: "AAAA-MM" ou "AAAA-MM-JJ", image, alt}
 * Événement daté (events) : {date: "AAAA-MM-JJ", time: "HH:MM", title, description, place}
 * Rendez-vous chaque semaine (weekly) : {weekday: 1 à 7 (1 = lundi, 3 = mercredi), time: "HH:MM", title, description}
 * Partenaires (partners) : {name, label} ; affichés seulement une fois confirmés par Bankai.
 * Contact : email vide = le formulaire prépare la demande pour l'appel ;
 *           email rempli = la demande s'ouvre dans la messagerie du visiteur, adressée à Bankai.
 */
window.BANKAI_DATA = {
  news: [],
  products: [],
  preorders: [],
  events: [],
  weekly: [],
  partners: [],
  contact: { email: '' }
};
