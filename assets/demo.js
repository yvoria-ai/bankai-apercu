/* Démonstration pour la présentation au client : active seulement avec ?demo dans l'adresse.
 * Chaque élément affiché porte la mention « Exemple ». Rien de ceci n'est une information réelle.
 * Ne jamais copier ces lignes dans data.js sans validation de Bankai.
 */
(() => {
  if (!/[?&]demo\b/.test(location.search)) return;
  const d = window.BANKAI_DATA || (window.BANKAI_DATA = {});
  const today = new Date();
  const iso = (offset) => { const t = new Date(today); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); };
  const month = (offset) => { const t = new Date(today.getFullYear(), today.getMonth() + offset, 1); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); };
  d.demo = true;
  d.news = [
    { title: 'Nouveau tome de manga', category: 'manga', image: 'exemple-manga.webp', status: 'Nouveau' },
    { title: 'Coffret de cartes à collectionner', category: 'cartes', image: 'exemple-cartes.webp', status: 'Nouveau' },
    { title: 'Figurine de collection', category: 'figurines', image: 'exemple-figurines.webp', status: 'Nouveau' },
    { title: 'Intégrale manga, édition collector', category: 'manga', image: 'exemple-manga.webp', status: 'Retour en stock' },
    { title: 'Paquets de cartes, nouvelle extension', category: 'cartes', image: 'exemple-cartes.webp', status: 'Nouveau' },
    { title: 'Statuette sous vitrine', category: 'figurines', image: 'exemple-figurines.webp', status: 'Pièce unique' }
  ];
  d.preorders = [
    { title: 'Figurine articulée, nouvelle série', category: 'figurines', brand: 'Bandai', release: month(2), image: 'exemple-figurines.webp' },
    { title: 'Maquette à monter', category: 'figurines', brand: 'Bandai', release: month(3), image: 'exemple-figurines.webp' },
    { title: 'Coffret de cartes, prochaine extension', category: 'cartes', brand: 'Bandai', release: month(1), image: 'exemple-cartes.webp' }
  ];
  d.weekly = [
    { weekday: 3, time: '14:00', title: 'Mercredi des joueurs', description: 'Tournoi de cartes ouvert à tous les niveaux.' }
  ];
  d.events = [
    { date: iso(9), time: '18:30', title: 'Soirée karaoké', description: 'Génériques d’animés, inscription en boutique.' },
    { date: iso(16), time: '14:00', title: 'Après-midi jeux de rôle', description: 'Partie d’initiation, places limitées.' }
  ];
  d.partners = [{ name: 'Card Maniac × Redline', label: 'Partenaire' }];
})();
