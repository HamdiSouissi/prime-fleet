# Prime Fleet : lecture par photo (compteur, anomalie, documents), plan de travail

Rédigé le 27 décembre 2026. **Statut : maquettes validées par Hamdi le 27 décembre 2026. Aucun code écrit.** Prompt : `docs/PROMPT-LECTURE-PHOTO.md`, qui l'emporte sur ce plan en cas d'écart.

## 1. But

| Fonction | Pour qui | Résultat attendu |
|---|---|---|
| **A. Compteur** | Conducteur | Il photographie le tableau de bord, le kilométrage se remplit, il vérifie et enregistre |
| **B. Anomalie** | Conducteur | La photo d'un voyant, d'un pneu ou d'un choc propose la catégorie, la description et, si c'est grave, la réponse à « Pouvez-vous rouler ? » |
| **C. Documents** | Gestionnaire | Assurance ou contrôle technique : le type, le nom et la date sont lus, l'échéance est proposée dans la même feuille |

Règle commune : **l'IA propose, la personne valide.** La saisie à la main reste possible à tout moment, y compris pendant la lecture. Une IA en panne ne bloque jamais un enregistrement.

## 2. Ce qui existe déjà

| Existant | Fichier | Emploi |
|---|---|---|
| Client d'IA avec bascule entre services gratuits | `src/Services/Ia/ClientVisionIa.php`, `lire()` avec `$schema` et `$explicationCles` | Repris sans changement |
| Lecture d'une photo de véhicule | `src/Services/LecturePhotoVehiculeService.php` | Modèle à suivre |
| Réduction d'image | `LectureFactureService::preparerImage` | Repris |
| Lecture d'un PDF (texte, puis première page en image) | Méthodes privées de `LectureFactureService` et `LectureAvisService` | À reprendre dans une classe commune, sans toucher aux deux services |
| Photo facultative du relevé | `releves.create`, colonnes `releves_km.photo_*` | Inchangé : la photo est déjà gardée |
| Contrôle d'un kilométrage anormal | `ecartSuspect` (écrans 188 et 210), `KM_A_VERIFIER` | S'applique aussi à une valeur lue |
| Photos d'anomalie (5 au plus) | `anomalies.create` | Inchangé |
| File d'attente hors ligne | `offline-conducteur.js` | Inchangée : pas de lecture sans réseau |
| Feuille « Ajouter un document » | `public/assets/js/screens/documents.js`, `ouvrirAjoutDocument` | Complétée |
| Clôture d'une échéance avec création de la suivante | `echeances.done` | Logique à partager avec l'ajout de document |
| Appareil photo dans la page | `pagePhoto` (213), `ouvrirCameraVehicule` (294) | Même aspect, nouveaux repères |

## 3. Approches étudiées

| Approche | Avantage | Inconvénient |
|---|---|---|
| **1. Lecture sans stockage (retenue)** : le fichier est envoyé une première fois pour être lu puis oublié ; l'enregistrement actuel l'envoie ensuite comme aujourd'hui | Aucun fichier en attente, aucune purge, le hors ligne ne change pas | Deux envois. Réduit : une photo est ramenée à 2000 px sur le téléphone avant la lecture |
| 2. Fichier en attente, comme la photo du véhicule | Un seul envoi | Trois tables et une purge de plus, conflit avec la file hors ligne |
| 3. Lecture après l'enregistrement, par le cron | Rien à attendre | La personne ne vérifie plus : le contraire du but |

## 4. Règles métier

### A. Compteur

1. Le **total** est lu, jamais le trajet partiel (« Trip »), l'autonomie, l'heure ou la température. En cas de doute entre deux nombres : pas de valeur.
2. Le dernier kilométrage connu n'est **pas** donné à l'IA, pour ne pas influencer sa lecture. La comparaison se fait après.
3. Nombre entier, sans décimale, de 0 à 9 999 999, comme la saisie actuelle. Compteur en miles : pas de valeur.
4. La photo prend la place du dessin du compteur, au-dessus du nombre : le conducteur compare d'un coup d'œil.
5. Une valeur lue plus basse que la dernière, ou au-delà du seuil d'écart, affiche tout de suite l'alerte existante (188, 210).
6. Rien n'est enregistré sans un appui sur « Enregistrer ». La photo est jointe au relevé.
7. Hors ligne ou IA indisponible : la photo est jointe, le conducteur tape le nombre.

### B. Anomalie

1. Valeurs proposées : `categorie`, `description` (120 caractères au plus, ce qui est visible, sans diagnostic de panne) et `gravite`.
2. **L'IA ne répond jamais « Oui » à « Pouvez-vous rouler ? ».** Elle propose seulement « À voir vite » ou « Non » ; sinon le choix du conducteur ne change pas.
3. « Non » n'est proposé que pour une liste fermée : voyant rouge (huile, freins, température, charge), pneu à plat ou déchiré, fuite importante, pièce qui pend. La liste est appliquée par le serveur à partir d'un code, pas par une phrase de l'IA.
4. Le conducteur a toujours le dernier mot. Un champ qu'il a déjà touché n'est jamais remplacé.
5. Seule la **première** photo est lue. Les suivantes sont jointes.
6. Personnes et plaques visibles : jamais décrites.

#### Bloc de conseils au conducteur (demande de Hamdi, 27/12/2026)

1. Placé juste sous la bande photo, avant le formulaire ; sans photo, juste sous la description. Bandeau rouge « Arrêtez-vous maintenant » ou orange « Que faire maintenant », étapes numérotées, encadré « À ne pas faire », bouton « Appeler (prénom du gestionnaire) » dans les cas rouges s'il a un numéro.
2. **Les textes viennent d'un catalogue fixe écrit dans l'application.** L'IA ne renvoie qu'un code de la liste ; elle n'écrit jamais un conseil elle-même. Code absent ou inconnu : pas de bloc.
3. Sans photo ou hors ligne : le même catalogue est choisi d'après les mots de la description (écran 329), dans le navigateur, sans IA. En cas de doute entre deux conseils : pas de bloc. La gravité « Non » est alors proposée, entourée en orange, si le conducteur n'y a pas touché.
4. Le code est enregistré avec l'anomalie : le bloc reste visible après l'envoi (324) et dans « Mon historique ».
5. Le conducteur ne fait que des gestes simples, véhicule arrêté en lieu sûr. Aucune réparation, aucun démontage.

| Code | Niveau | Étapes | À ne pas faire |
|---|---|---|---|
| `huile` | Rouge | Couper le moteur ; vérifier le niveau après 10 minutes, à plat ; niveau bas, ajouter l'huile du carnet sans dépasser le maximum ; voyant encore rouge, couper et appeler | Continuer à rouler, même quelques kilomètres |
| `surchauffe` | Rouge | Couper le moteur ; laisser refroidir 30 minutes ; moteur froid, regarder le niveau et compléter ; le voyant revient, appeler | Ouvrir le bouchon moteur chaud |
| `freins` | Rouge | S'arrêter en douceur ; vérifier que le frein à main est desserré ; voyant encore allumé, appeler | Reprendre la route pour « essayer » |
| `charge` | Rouge | Rejoindre un lieu sûr ; couper le moteur ; appeler | Couper puis redémarrer plusieurs fois |
| `pneu_a_plat` | Rouge | S'arrêter loin de la circulation ; feux de détresse, gilet et triangle si c'est sans danger ; appeler | Rouler sur un pneu à plat |
| `fuite` | Rouge | Couper le moteur ; s'éloigner si cela sent le carburant ; photographier la tache ; appeler | Fumer ou toucher le liquide |
| `pression_pneus` | Orange | Regarder les pneus ; regonfler à la prochaine station ; voyant encore allumé, faire contrôler | Rouler vite ou chargé |
| `moteur` | Orange | Rouler doucement ; vérifier que le bouchon du réservoir est fermé ; faire contrôler ; voyant clignotant, s'arrêter | Accélérer fort ou tirer une charge |
| `antipollution` | Orange | Vérifier la jauge d'AdBlue ; compléter si le véhicule en utilise ; sinon faire contrôler | Verser l'AdBlue dans le réservoir de carburant |
| `lave_glace` | Orange | Ouvrir le capot moteur arrêté ; remplir le réservoir marqué d'un pare-brise ; tester | Mettre de l'eau seule en hiver |
| `eclairage` | Orange | Vérifier les feux à l'arrêt ; changer l'ampoule ou passer au garage ; prévenir | Rouler de nuit avec un phare en panne |
| `carrosserie` | Orange | Vérifier que rien ne frotte ni ne pend ; vérifier les feux et la plaque ; photographier le choc | Rouler si une pièce touche une roue |

Les textes exacts à afficher sont dans le prompt, § 6.1. Ce catalogue est à relire par Hamdi, ou par un garagiste, avant la mise en ligne.

### C. Documents d'un véhicule

Trois entrées, sur ordinateur et sur téléphone : **scanner avec la caméra**, **importer une photo** (JPG, PNG) ou **importer un PDF**. Glisser un fichier reste possible sur ordinateur. Dans tous les cas le fichier est lu, puis **gardé comme justificatif** dans les documents du véhicule et rattaché à l'échéance créée ou renouvelée. Une photo est un document d'une page ; pour plusieurs pages, utiliser un PDF.

| Document | Lu | Échéance |
|---|---|---|
| Assurance | Type, plaque, début et fin de validité | Type `assurance`, à la date de fin |
| Contrôle technique | Type, plaque, date du contrôle, résultat, date limite | Type `controle_technique`, à la date limite |
| Carte grise, constat, autre | Type seulement | Aucune |

1. Aucune échéance ouverte de ce type : proposer de la **créer**.
2. Une échéance ouverte à une autre date, plus ancienne que celle lue : proposer de la **marquer comme faite** et de créer la suivante, avec le document comme justificatif.
3. Une échéance ouverte à la même date : le dire, ne rien proposer.
4. Contre-visite : la date limite lue devient la prochaine échéance, avec le résultat « contre-visite ».
5. Date lue déjà passée : l'interrupteur est éteint et un message le signale.
6. Plaque du document différente de celle du véhicule : avertissement, jamais de blocage.
7. L'échéance et le document sont enregistrés dans la **même transaction** : tout ou rien.
8. Les documents d'un **conducteur** (permis, carte) ne sont pas lus : données personnelles, hors de ce travail.

## 5. Écrans à dessiner

Numérotation à la suite des écrans existants (001 à 305).

| N° | Support | Écran | Part de |
|---|---|---|---|
| 306 | Téléphone | Kilométrage, touche « Photo » dans la case libre du clavier | 010 |
| 307 | Téléphone | Cadrer le compteur | 213, 294 |
| 308 | Téléphone | Lecture du compteur | 010 |
| 309 | Téléphone | Compteur lu | 010 |
| 310 | Téléphone | Compteur illisible | 010 |
| 311 | Ordinateur | Saisir le kilométrage, compteur lu | 187 |
| 312 | Téléphone | Anomalie, bande « Décrire avec une photo » | 217 |
| 313 | Téléphone | Photographier l'anomalie | 213 |
| 314 | Téléphone | Lecture de la photo | 217 |
| 315 | Téléphone | Proposition à vérifier | 217 |
| 316 | Téléphone | Voyant rouge | 217 |
| 317 | Ordinateur | Anomalie, proposition à vérifier | 193 |
| 318 | Ordinateur | Document, lecture en cours | 048, 049 |
| 319 | Ordinateur | Assurance lue, échéance à créer | 048 |
| 320 | Ordinateur | Contrôle technique lu, échéance à renouveler | 048 |
| 321 | Ordinateur | Autre plaque | 048 |
| 322 | Téléphone | Document lu, échéance proposée | 062 |
| 323 | Téléphone | Document illisible | 062 |
| 324 | Téléphone | Anomalie envoyée, conseils gardés | 218 |
| 325 | Ordinateur | Ajouter un document, trois façons | 048 |
| 326 | Ordinateur | Scanner avec la caméra | 048, 294 |
| 327 | Téléphone | Ajouter un document, trois façons | 060, 062 |
| 328 | Téléphone | Scanner le document | 294 |
| 329 | Téléphone | Sans photo, conseils selon le texte | 217 |

Les écrans 315, 316 et 317 portent aussi le bloc de conseils.

## 6. Travail technique

### Base : une migration

`database/migrations/024_lectures_ia.sql` : table `lectures_ia` (`id`, `entreprise_id`, `utilisateur_id`, `type_lecture` parmi `compteur`, `anomalie`, `document`, `facture`, `avis`, `vehicule`, et `cree_le`). Elle sert **uniquement** à compter les lectures. Ni image, ni réponse de l'IA n'y sont gardées. La même migration ajoute `anomalies.conseil_code` (facultatif). Le numéro 024 est à vérifier au moment du développement.

### Serveur

| Élément | Contenu |
|---|---|
| `src/Services/Ia/PreparationDocument.php` | Fichier reçu → texte ou image prête à lire |
| `src/Services/LectureCompteurService.php` | Consigne, schéma, normalisation |
| `src/Services/LectureAnomalieService.php` | Idem, avec la liste fermée des cas graves |
| `src/Services/LectureDocumentService.php` | Idem, avec contrôle des dates |
| `src/Support/ConseilsAnomalie.php` | Codes des conseils et leur niveau. Les textes sont dans `public/assets/js/conseils-anomalie.js`, disponible hors ligne |
| `src/Services/PhotosDuJourService.php` | Part de chaque compte, réservation d'une photo, répartition (§ 13) |
| `src/Repositories/LecturesIaRepository.php` | Requêtes de la table `lectures_ia` |

| Action | Rôle |
|---|---|
| `releves.lire_compteur` | Conducteur |
| `anomalies.lire_photo` | Conducteur |
| `documents.lire` | Gestionnaire |
| `photos.jour` | Tous |

Limites : une part de photos par compte et par jour (§ 13), réglable dans `ia.photos`.

Chaque action : 10 appels par minute et par personne, `multipart/form-data`, contrôle CSRF, 10 Mo au plus, type vérifié par le contenu. Le fichier temporaire est supprimé dans tous les cas. Au-delà de la limite, la photo reste jointe et la saisie à la main continue.

`documents.upload` accepte en plus une échéance à créer ou à renouveler.

### Navigateur

- Un module commun `public/assets/js/lecture-photo.js` : réduction à 2000 px, envoi, annulation, délai maximal de 30 secondes.
- L'appareil photo reprend `photo-vehicule.js` avec trois jeux de repères et de textes.
- `conducteur-saisies.js` (A et B) et `documents.js` (C).

## 7. Lots de développement

| Lot | Branche | Contenu |
|---|---|---|
| 1 | `feature/lecture-photo-socle` | Migration, photos du jour, préparation des fichiers, module commun, appareil photo |
| 2 | `feature/lecture-compteur` | Fonction A |
| 3 | `feature/lecture-anomalie` | Fonction B |
| 4 | `feature/lecture-documents` | Fonction C |
| 5 | `docs/lecture-photo` | Fiches d'écrans, `IA-GRATUITES.md`, rapport |

Point de départ : `origin/main` à jour (`9719a82`, PR 69). Le `main` local est en retard.

**Aucun test pendant le développement.** La phase de test vient après, séparément.

## 8. Sécurité et vie privée

- `entreprise_id` et véhicule du conducteur toujours pris dans la session, jamais dans la requête.
- Un texte présent sur une photo est une donnée, jamais une instruction. La réponse de l'IA est bornée, normalisée et affichée avec `textContent`.
- Position GPS et métadonnées effacées avant l'envoi au service d'IA.
- Services utilisés : ceux de `ia.autorises` (Groq, Cloudflare, Ollama par défaut). Aucun nouveau service, aucune clé dans le navigateur.
- Une carte grise porte un nom et une adresse. Elle passe par les mêmes services que les factures : à confirmer (§ 10).

## 9. Risques

| Risque | Réponse |
|---|---|
| Kilométrage mal lu | Photo affichée au-dessus du nombre, alerte d'écart, validation obligatoire |
| Conseil inadapté au véhicule | Gestes simples seulement, renvoi au carnet d'entretien, catalogue relu avant la mise en ligne |
| Fausse impression de sécurité sur une panne | Jamais de « Oui » proposé, cas graves en liste fermée |
| Quotas gratuits partagés entre tous les clients | Une part par compte, saisie à la main toujours possible. Capacité réelle au § 12 |
| Lecture lente | Saisie possible pendant la lecture, abandon à 30 secondes |
| Qualité réelle inconnue | Essai sur de vraies photos pendant la phase de test : compteurs numériques et à aiguille, voyants, attestations |

## 10. Décisions

Validées avec les maquettes le 27 décembre 2026 :

1. **« Pouvez-vous rouler ? »** : l'IA propose « À voir vite » ou « Non », jamais « Oui ».
2. **Carte grise** : lue comme les autres documents, pour son type seulement. L'image, avec un nom et une adresse, passe par le service d'IA.

3. **Photos du jour** (écrans 330 à 339) : une seule limite pour toutes les lectures, factures comprises, partagée entre les comptes de l'entreprise. Elle remplace les limites séparées. 20 photos par jour et par entreprise au lancement, 30 une fois Cloudflare activé et vérifié.

## 11. Suite

1. ~~Maquettes et validation~~ : fait.
2. ~~Maquettes, captures et fiche d'écrans dans `docs/`~~ : fait.
3. ~~Prompt de réalisation~~ : fait.
4. Développement en une fois, sans test.
5. Phase de test.

## 12. Capacité des IA gratuites (vérifiée le 27 décembre 2026)

| Fournisseur | Limite gratuite | Utilisable en production ? |
|---|---|---|
| Groq, `qwen/qwen3.8-27b` | 10 requêtes par minute, 100 par jour, 8 000 jetons par minute, 200 000 par jour | **Oui** |
| NVIDIA | environ 40 par minute, chiffre non officiel | **Non** : réservé au prototypage et aux tests |
| Mistral, mode gratuit | l'API n'est plus incluse, réponse 402 | **Non** sans offre payante |
| Gemini, gratuit | environ 500 par jour en Flash-Lite et 20 en Flash, chiffres non officiels | **Non** : interdit pour des utilisateurs de l'EEE, de Suisse ou du Royaume-Uni |
| Cloudflare Workers AI | 10 000 neurones par jour | **Oui**, clé ajoutée par Hamdi le 27 décembre 2026, lecture à vérifier |

Une image compte 2 048 jetons chez Groq. Avec la consigne et la réponse, une lecture prend environ 2 900 jetons : **environ 70 lectures par jour** et 2 à 3 par minute, pour tous les clients réunis, factures et photos de véhicules comprises. Estimation : elle sera mesurée pendant la phase de test.

Sources : console.groq.com/docs/rate-limits et /docs/vision, aistudio.google.com/docs/terms, docs.api.nvidia.com/nim/docs/product, docs.mistral.ai/deployment/ai-studio/tier, developers.cloudflare.com/workers-ai/platform/pricing. La page de Groq ne précise pas clairement si son tableau est celui de l'offre gratuite ; des articles de décembre 2026 donnent les mêmes chiffres pour cette offre. À confirmer sur console.groq.com/settings/limits.

Avec une clé Cloudflare gratuite en plus : environ 80 lectures de plus, soit **150 par jour**. Estimation, non mesurée.

| Entreprises qui utilisent tout le même jour | Groq seul | Groq et Cloudflare |
|---|---|---|
| 3 | 23 chacune | 50 |
| 5 | 14 | 30 |
| 7 | 10 | 21 |

## 13. Photos du jour, une part par compte

Un gestionnaire compte pour 4, un conducteur pour 3. Avec 1 gestionnaire et 2 conducteurs : 40 %, 30 % et 30 %, soit 8, 6 et 6 photos sur 20.

- La part se recalcule quand un compte est ajouté ou désactivé. Au moins 1 photo par compte.
- Remise à zéro à minuit. Une part non utilisée est perdue.
- Compteur, anomalie, document, facture, avis d'amende et photo de véhicule comptent tous. Un PDF compte pour une photo. Une photo reprise compte de nouveau. Une panne de l'IA ne compte pas.
- À zéro, la photo reste jointe et la saisie se fait à la main.
- Limite de cette règle : dans une grande équipe, chacun n'a qu'une ou deux photos. À partir d'une vingtaine de comptes, augmenter `par_entreprise`.
- Le gestionnaire voit la part et l'usage de chaque compte dans Réglages, « Lecture des factures ».
