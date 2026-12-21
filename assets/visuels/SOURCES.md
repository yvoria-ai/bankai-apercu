# Visuels des personnages : sources et droits

**Statut : à valider pour les droits avant la mise en ligne publique.**

Ce sont des photos officielles de produits Bandai, prises sur les sites du fabricant le 21.12.2026,
puis détourées (fond retiré par BiRefNet, sans retouche des figurines) et converties en WebP.
Aucune image n'a été dessinée ni générée par IA.

| Fichier | Personnage | Produit | Page source | Image d'origine |
|---|---|---|---|---|
| `luffy.webp` | Luffy (One Piece) | S.H.Figuarts Monkey D. Luffy -Nouveau Monde- (Bandai Spirits) | https://tamashiiweb.com/item/16083/ | `tamashiiweb.com/storage/images/products/sub/e6f017b0-f3f7-4bd8-9b80-603afccc3dfd.webp` |
| `goku.webp` | Goku (Dragon Ball) | S.H.Figuarts Son Goku (Bandai Spirits) | https://tamashiiweb.com/item/15572/ | `item_0000015572_2BXsFM1Z_04.jpg` |
| `goku-a-bientot.webp` | Goku qui salue | même produit | https://tamashiiweb.com/item/15572/ | `item_0000015572_2BXsFM1Z_03.jpg` |
| `ichigo.webp` | Ichigo (Bleach) | S.H.Figuarts Kurosaki Ichigo -Getsuga Tenshō- (Bandai Spirits) | https://tamashiiweb.com/item/15191/ | `item_0000015191_EYuFBYFo_01.jpg` |
| `pikachu.webp` | Pikachu (Pokémon) | Pokémon Plamo Collection Quick!! 03 Pikachu, pose de combat (Bandai Spirits) | https://bandai-hobby.net/item/01_3347/ | `bandai-a.akamaihd.net/bc/img/model/xl/1000154983_1.jpg` |

Mentions des ayants droit :
- One Piece © Eiichiro Oda / Shueisha, Toei Animation.
- Dragon Ball © Bird Studio / Shueisha, Toei Animation.
- Bleach © Tite Kubo / Shueisha, TV Tokyo, dentsu, Pierrot.
- Pokémon © Nintendo · Creatures · GAME FREAK · TV Tokyo · ShoPro · JR Kikaku © Pokémon.

## À faire avant la vraie mise en ligne

1. Bankai demande à son fournisseur ou au distributeur Bandai en Suisse s'il peut utiliser les photos
   officielles des produits qu'il vend pour illustrer son site. C'est souvent admis pour un revendeur,
   mais il faut l'avoir par écrit.
2. Sans accord, deux remplacements possibles, sans changer le code :
   - mieux : photographier en boutique les vraies figurines vendues chez Bankai, sur fond uni, puis
     les détourer de la même façon ;
   - sinon : vider `heroScene.characters` et `closing.image` dans `assets/data.js` ; le site reprend
     alors la photo du mur de figurines et la photo de la vitrine.
