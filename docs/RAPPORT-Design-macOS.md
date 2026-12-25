# Refonte macOS : rapport final

25 décembre 2026. Lots 1 à 13, branche `feature/design-macos`, rien n'est fusionné dans `main`.

## Résultat des écrans

| Résultat | Nombre | Écrans |
|---|---|---|
| Conformes | 289 | voir `docs/design-macos/AVANCEMENT.md` |
| Avec écart accepté | 2 | 014, 023 |
| Non vérifiés | 2 | 021, 205 |

- **008** : le choix Liste, Semaine, Mois a été ajouté, car sa fiche renvoie vers ces vues. Le contenu descend de 60 px. Conforme par décision de Hamdi.
- **014** : planche de six alertes. Les titres sont à 21 px comme sur les écrans d'alerte pris seuls, 19 px sur la planche. « Contrôle technique fait ? » est remplacée par la feuille complète 094.
- **023** : le message est un peu plus petit que sur la capture. Le format de l'écran 211 a été repris, les deux captures se contredisent.
- **021 et 205** : écran verrouillé et écran d'accueil, dessinés par le téléphone lui-même. Les textes, le manifeste et les icônes ont été contrôlés.

### Méthode

- 280 écrans ouverts dans Chrome avec une entreprise de démonstration, puis comparés à la maquette : position, taille et style des textes, plus un regard écran par écran.
- 8 e-mails (178 à 184 et 280) comparés dans leur rendu HTML.
- 034 et 035 (logo et icône) comparés par les fichiers livrés.
- « Conforme » porte sur la mise en page. Les chiffres, noms et dates viennent des données de démonstration et diffèrent parfois de la capture.
- Éléments ajoutés sous la partie visible d'un écran, pour ne perdre aucune fonction : ils sont notés dans `docs/design-macos/QUESTIONS.md`.

## Nettoyage

- 22 fichiers JavaScript, 8 feuilles de style et 8 images de l'ancien logo supprimés, après recherche de leurs usages.
- Les compteurs `compteur-grand.svg`, `compteur-grand-vide.svg`, `compteur-petit.svg` et `compteur-widget.svg` sont gardés, comme demandé.
- Comparaison des écrans avant et après : aucun changement dû au nettoyage.

## Défauts trouvés pendant le contrôle final, corrigés

- La fin des fenêtres « Mon véhicule », « Réglages » et « Accueil » du conducteur restait cachée par le dock sur un écran bas.
- Les semaines du calendrier du mois n'avaient pas toutes la même hauteur.
- La barre du mois en cours était invisible sur l'onglet Coûts d'un véhicule.
- Quand le serveur ne répond pas à l'envoi d'une facture, une alerte propose maintenant de la renvoyer sans reprendre la photo.
- Sur le téléphone, « Ajouter le document » restait actif avec un fichier refusé.

## Corrections après la relecture de Hamdi

- La déconnexion détache l'appareil des notifications par tous les boutons : Réglages du gestionnaire et du conducteur, menu Fichier, écran du mot de passe temporaire. Sans réponse du serveur, le navigateur coupe quand même l'abonnement.
- Photo du compteur et date du relevé de retour sur le téléphone, sous la première vue de 010, aussi hors ligne. Cette photo n'accepte plus les PDF, que le serveur refusait déjà.
- Textes neutres pour le gestionnaire (194, 197, 209, 217, 218, 221) et texte de la zone de facture de 139 corrigé.

## Tests

Passe complète du 25/12/2026, après les corrections (`node scripts/tests-complets.mjs`) : **21 suites sur 21 réussies**, 14 suites PHP (438 vérifications) et 7 suites navigateur, dont une nouvelle pour la déconnexion et le relevé du téléphone.

- Tests adaptés : les six suites navigateur suivent les nouveaux écrans, avec des outils communs dans `tests/support/navigateur.mjs`.
- `CoutsTest` et `EcheancesTest` échouaient sous Windows à cause de la façon de lancer un script. Ce lancement est corrigé, les vérifications n'ont pas changé.
- Toutes les applications ont été ouvertes dans 7 tailles d'écran, de 360 à 1 920 px, sans erreur de console ni débordement.

Non testé en réel : paiement Stripe, notifications sur un téléphone, envoi d'e-mails à une vraie adresse, Safari et iPhone.

## Mise en route

1. `php scripts/migrate.php` (migrations 014 à 020, ajouts seulement).
2. Renseigner `app.public_url` dans `config/config.php`, sinon les e-mails n'ont pas de bouton.
3. Notifications : `php scripts/cles-push.php`, puis copier le bloc affiché dans `config/config.php`.

## Choix tranchés

Les choix de `docs/design-macos/QUESTIONS.md` sont tous tranchés le 25/12/2026. Il reste deux actions :

- **77** : clés des notifications à créer.
- **71** : relance d'un paiement à essayer avec une clé de test Stripe.
