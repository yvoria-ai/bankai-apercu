/* Démonstration pour la présentation au propriétaire : active seulement avec ?demo dans l'adresse.
 * Chaque élément porte la mention « Exemple ». Aucun prix, aucune référence ni aucun événement réel.
 * Ne jamais copier ces lignes dans data.js sans validation de Bankai.
 */
(() => {
  if (!/[?&]demo\b/.test(location.search)) return;
  const d = window.BANKAI_DATA || (window.BANKAI_DATA = {});
  const today = new Date();
  const iso = offset => { const t = new Date(today); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); };
  const month = offset => { const t = new Date(today.getFullYear(), today.getMonth() + offset, 1); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); };
  d.demo = true;
  d.news = [
    { title: 'Nouveau tome', licence: 'Licence à renseigner', category: 'manga', image: 'exemple-manga.webp', availability: 'disponible', status: 'Nouveau' },
    { title: 'Coffret de cartes', licence: 'Licence à renseigner', category: 'cartes', image: 'exemple-cartes.webp', availability: 'stock-limite', status: 'Nouveau' },
    { title: 'Figurine de collection', licence: 'Licence à renseigner', category: 'figurines', image: 'exemple-figurines.webp', availability: 'disponible', status: 'Nouveau' },
    { title: 'Intégrale, édition collector', licence: 'Licence à renseigner', category: 'manga', image: 'exemple-manga.webp', availability: 'sur-commande' },
    { title: 'Paquets de cartes', licence: 'Licence à renseigner', category: 'cartes', image: 'exemple-cartes.webp', availability: 'disponible' },
    { title: 'Statuette', licence: 'Licence à renseigner', category: 'figurines', image: 'exemple-figurines.webp', availability: 'epuise' }
  ];
  d.preorders = [
    { title: 'Figurine articulée', licence: 'Licence à renseigner', category: 'figurines', brand: 'Bandai', release: month(2), image: 'exemple-figurines.webp' },
    { title: 'Maquette à monter', licence: 'Licence à renseigner', category: 'figurines', brand: 'Bandai', release: month(3), image: 'exemple-figurines.webp' },
    { title: 'Coffret de cartes', licence: 'Licence à renseigner', category: 'cartes', brand: 'Bandai', release: month(1), image: 'exemple-cartes.webp' }
  ];
  d.weekly = [{ weekday: 3, title: 'Rendez-vous du mercredi', description: 'Nom, horaire et inscription à confirmer par la boutique.' }];
  d.events = [
    { date: iso(9), time: '18:30', title: 'Soirée karaoké', game: 'Karaoké', registration: 'Inscription en boutique' },
    { date: iso(16), time: '14:00', title: 'Après-midi jeux de rôle', game: 'Jeu de rôle', registration: 'Places limitées, sur inscription' },
    { date: iso(23), time: '14:00', title: 'Tournoi de cartes', game: 'Cartes à collectionner', registration: 'Inscription par téléphone' }
  ];
  d.partners = { confirmed: true, items: [{ name: 'Cardmaniac' }, { name: 'Redline' }], pending: true };
})();
