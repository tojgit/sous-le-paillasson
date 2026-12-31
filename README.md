# Sous le paillasson (nom provisoire)

Pour les propriétaires qui louent : le plan du logement, où sont les choses, les infos pratiques. Le locataire, le ménage et l'artisan
ouvrent chacun leur lien, sans compte, dans leur langue.

Des pages statiques, sans étape de construction. Les scripts partagent le même espace de noms et se chargent dans cet ordre :

| Fichier | Rôle |
|---|---|
| `js/langues.js` | les phrases en cinq langues, une ligne chacune (à faire relire) |
| `js/moteur.js` | la maison dessinée, les pièces, les objets, la recherche |
| `js/compte.js` | connexion par code, synchronisation, et `vuesDe` : ce que chaque rôle a le droit de voir |
| `js/pro.js` | les écrans du propriétaire |
| `js/tournee.js` | la préparation en photos : une pièce après l'autre, un placard à la fois |
| `js/invite.js` | les écrans d'un lien ouvert, l'aperçu du propriétaire, le démarrage |

## Les données
`supabase/schema.sql` est la base entière (projet Supabase à part, `vhdbfeqcxvzsvkwqwfxq`). Aucune table n'est lisible directement, tout passe par
les fonctions `sp_…`. Le propriétaire publie avec son compte une « vue » par logement et par rôle : un lien ne lit que cette vue, un objet privé n'y est jamais écrit.
Si `vuesDe` change, augmenter `VV` dans `js/compte.js` : tout est republié à la prochaine ouverture.

L'adresse d'un lien finit par `#` et 128 bits au hasard. Le lien d'un séjour se ferme le lendemain du départ. L'accès ménage demande en plus un code (cinq erreurs : quinze minutes d'attente).

Chaque fiche ouverte par un visiteur est comptée une fois par jour et par lien (`sp_trouve`, table `reponses`). Le propriétaire ne reçoit que des totaux sur trente jours.

## Essais
`npm install`, puis `npm test` : les droits, sur une vraie base PostgreSQL en mémoire, puis l'appli entière dans un navigateur, branchée sur cette même base.

## Avant la mise en ligne
- Supabase, Authentication : modèle d'e-mail avec le code (`{{ .Token }}`), adresse du site, et un vrai service d'envoi (celui de Supabase n'écrit qu'aux membres de l'équipe).
- `sw.js` : changer le numéro du cache si la liste des fichiers change. `VERSION` est dans `js/moteur.js`.
