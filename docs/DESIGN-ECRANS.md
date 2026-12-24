---
name: Écrans Prime Fleet — textes exacts
description: Textes et structure de chaque écran validé (ordinateur et mobile), dans l'ordre d'apparition
---
# Écrans — contenu exact
Chaque écran = disposition, puis **liste des textes exacts dans l'ordre de lecture** extraite du code de la maquette validée. Les noms, plaques, montants et dates sont des **exemples** (données de démonstration, « Transports Martin », Master GE-482-KL…) : dans l'application ils viennent de la base ; **les libellés fixes, eux, doivent être repris tels quels**. Date de référence des maquettes : samedi 19 décembre 2026, 13:12.

Les phrases d'explication de la page de présentation (« Ce qu'on voit sur cette page », « Page validée… », bandeaux, notes) ne font **pas** partie de l'application et sont exclues.

## 1. Accueil gestionnaire (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-accueil.png` (1440×900).

### Disposition
Fond `.mac` (1440×900) + barre de menus + 4 blocs en verre posés sur le fond (pas de fenêtre plein écran) + dock.
- **Fenêtre principale « Échéances »** `.w1` : x 40, y 58, 760×688 (colonne : titre 30px/700 « … » avec mot clé en rouge `#D11F2B`, sous-titre 14px gris, 4 KPI `.kpis` en grille 4 colonnes, liste `.list` groupée `.grp`, lignes `.row` 40px | texte | 120px | 110px, pied `.wfoot`).
- **Widget 1** `.wg1` x 830, y 58, 200×220 (anneau de conformité 110×110) ; **widget 2** `.wg2` x 1050, y 58, 200×220 (liste `.fl` chiffres).
- **Fenêtre « Coût du mois »** `.w2` x 830, y 300, 420×446 (total 30px/700, pics, barres `.bar` 132px | flexible | 62px, légende).
- **Pile de notifications** `.notifs` x 1270, y 58, largeur 156, 3 cartes `.nf` (verre, rayon 14, 12px).
- **Dock** centré, bas 14px.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances
- à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €
- 12 véhicules
- Coût moyen
- 0,23 €/km
- Le plus cher
- Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- il y a 4 min
- Karim B. a envoyé une facture
- Total Énergies · 68,40 €
- Lue automatiquement
- il y a 1 h
- Anomalie signalée
- Jumpy : voyant pression pneus, 2 photos
- ce matin
- Inès D. a saisi son km
- Partner · 41 288 km
- Échéances
- 2
- 3

## 2. Véhicules

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-vehicules.png` (1440×900).

### Disposition
Une fenêtre en verre `.vw` x 40, y 50, 1360×740, grille **200px | 360px | flexible** (style Finder à 3 colonnes). Barre de titre `.wbar` 46px avec feux tricolores. Col. 1 `.side` : sections `.sg` (11px/600 gris) et items `.si`. Col. 2 `.mid` : titre « Véhicules » + bouton `+`, recherche `.srch` 30px, liste `.vl` de lignes `.vr` (icône 34px | nom + plaque | échéance colorée), ligne sélectionnée = fond noir `#0A0A0A` texte blanc. Col. 3 `.det` : fiche (barre d'actions `.dt` 50px, en-tête `.dh` avec illustration `.pic` 180×110 + nom 26px + plaque + puces, onglets `.tabs`, grille de cartes `.grid` 3 col., blocs `.two`, documents `.dl`).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Catégories
- Utilitaires
- 8
- Voitures
- 3
- Poids lourds
- 1
- À surveiller
- Échéance dépassée
- 1
- Sous 30 jours
- 4
- Coût au km élevé
- 2
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Peugeot Partner
- FT-219-RB · Inès D.
- Assurance dans 4 j
- Citroën Jumpy
- HB-730-TZ · Julien P.
- Vidange dans 590 km
- Ford Transit
- EK-115-QP · Sara M.
- Pneus dans 27 j
- Renault Trafic
- GN-904-AC · Yanis K.
- À jour
- Renault Clio
- FV-377-HD · Léa T.
- À jour
- Iveco Daily 35S
- EZ-668-MN · Sans conducteur
- Révision en mars
- Peugeot 208
- GB-512-SR · Nora B.
- À jour
- Modifier
- Changer de conducteur
- ＋ Dépense
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- Contrôle technique dépassé de 2 jours
- En service
- Aperçu
- Échéances
- Documents
- Entretiens
- Coûts
- Sinistres
- Kilométrage
- 86 420 km
- +1 240 km ce mois · saisi par Karim hier
- Conducteur
- KB
- Karim B.
- Permis B et C valides
- Coût réel ce mois
- 1 180 €
- 0,41 €/km · moyenne flotte 0,23 €/km
- Échéances
- Contrôle technique
- 17 déc., dépassé
- Vidange
- à 90 000 km
- Assurance
- 31 mars 2027
- Révision constructeur
- juin 2027
- Dernières dépenses
- Embrayage · Garage Durand
- 520 €
- Plein · Total Énergies
- Facture lue
- 92,10 €
- Plein · Intermarché
- Facture lue
- 88,60 €
- Lavage
- 18 €
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance
- JPG
- Contrôle technique 2024
- JPG
- Constat 03/11
- ＋ Ajouter
- 2
- 3

## 3. Conducteurs

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-conducteurs.png` (1440×900).

### Disposition
Même fenêtre `.vw` 3 colonnes que Véhicules (200 | 360 | flexible). Col. 2 : équipe avec avatars ronds `.av` 36px (couleur unie par personne). Col. 3 : fiche conducteur (grand avatar `.avbig` 96px dégradé `#8E8CFF→#5E5CE6`, véhicule, km, carburant, permis/qualifications avec dates, activité app, documents).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 3
- Permis CE
- 1
- À surveiller
- Amendes à désigner
- 2
- Permis sous 90 j
- 2
- Sinistres cette année
- 1
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis…
- SM
- Sara M.
- Ford Transit · B, C
- Visite médicale 18 j
- KB
- Karim B.
- Renault Master · B, C
- Amende à désigner
- ID
- Inès D.
- Peugeot Partner · Permis B
- À jour
- JP
- Julien P.
- Citroën Jumpy · Permis B
- À jour
- YK
- Yanis K.
- Renault Trafic · Permis B
- À jour
- LT
- Léa T.
- Renault Clio · Permis B
- Permis expire en mars
- NB
- Nora B.
- Peugeot 208 · Permis B
- À jour
- MA
- Marc A.
- Toyota Proace · Permis B
- En congé
- Modifier
- Envoyer un message
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Visite médicale du permis C dans 18 jours
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Véhicules
- Amendes et sinistres
- Activité
- Véhicule affecté
- Ford Transit
- F
- EK-115-QP
- depuis janv. 2024
- Kilomètres ce mois
- 1 840 km
- Saisis chaque soir dans l'application
- Carburant ce mois
- 412 €
- 6 pleins · 9,1 L/100 km
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Permis C · visite médicale
- 6 janvier
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Dernière activité
- Kilométrage saisi · 64 905 km
- hier 18:42
- Plein · Total Énergies
- Facture lue
- hier
- Anomalie · rétroviseur fissuré
- 12 déc.
- Aucune amende ni sinistre en 2026
- Documents
- JPG
- Permis recto
- JPG
- Permis verso
- PDF
- Attestation FCO
- PDF
- Carte conducteur
- ＋ Ajouter
- 2
- 3

## 4. Échéances

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-echeances.png` (1440×900).

### Disposition
Fenêtre `.vw.ew4` : grille **190px | flexible | 340px**. Col. 1 : filtres types (`.cb` carrés 13px couleur du type) + statuts + encart rappels `.rem`. Col. 2 `.calw` : calendrier mensuel façon Calendrier macOS (en-tête `.calh` 20px, jours `.dow`, grille `.cal` 7×5, jour courant = pastille rouge `#E5202E`, week-ends `rgba(0,0,0,.02)`, pastilles `.pill` par type ; `.done` barré gris, `.est` bordure pointillée indigo = prévu, `.sel` = anneau blanc + rouge). Col. 3 `.ed` : détail de l'échéance (alerte `.late` rouge pâle, boutons `.acts`, rappels envoyés, historique, justificatif).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Dépassé depuis 2 jours
- Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30 jours avant
- 17 nov.
- 15 jours avant
- 2 déc.
- 3 jours avant
- 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Centre
- Autosur Pantin
- PDF
- PV contrôle 2024
- ＋ Joindre le nouveau PV
- 2
- 3

## 5. Coûts

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-couts.png` (1440×900).

### Disposition
Fenêtre `.vw.ew5` : grille **180px | flexible | 400px**. Col. 1 : période / catégories (pourcentages) / factures. Col. 2 `.cmid` : titre « Coût réel · 2026 », contrôle segmenté, boutons « Exporter » et « + Dépense », 4 KPI `.ck`, graphique empilé 12 mois `.chart` (hauteur barres 150px, couleurs carburant `#1D1D1F`, assurance `#AEAEB2`, entretien `#5E5CE6`, réparations `#E5202E`, mois courant en gras, autres à 85 % d'opacité), classement `.rank` « Coût au km par véhicule » (nom 170px | barre 8px | valeur 60px ; barre rouge `#E5202E` pour le plus cher, noire sinon). Col. 3 `.inv` : « Factures à vérifier » avec pastille orange, liste `.ivl`, reçu `.rcpt` 140px incliné −2°, champs lus `.fr`, boutons « Valider la dépense » / « Corriger » / « Refuser ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Période
- Ce mois
- 3 derniers mois
- Année 2026
- Catégories
- Carburant
- 62 %
- Assurance
- 15 %
- Entretien
- 14 %
- Réparations
- 9 %
- Factures
- À vérifier
- 3
- Toutes les factures
- 412
- Coût réel · 2026
- Par véhicule
- Par conducteur
- Exporter
- ＋ Dépense
- Total de l'année
- 48 916 €
- Coût moyen
- 0,23 €/km
- Kilomètres
- 214 600 km
- Le plus cher
- Master · 0,41 €/km
- Par mois
- Carburant
- Assurance
- Entretien
- Réparations
- janv.
- févr.
- mars
- avr.
- mai
- juin
- juil.
- août
- sept.
- oct.
- nov.
- déc.
- Novembre : embrayage du Master (520 €) et pare-brise du Transit (430 €).
- Coût au km par véhicule
- moyenne flotte 0,23 €
- Renault Master
- GE-482-KL
- 0,41 €
- Iveco Daily
- EZ-668-MN
- 0,29 €
- Ford Transit
- EK-115-QP
- 0,26 €
- Toyota Proace
- GC-221-LV
- 0,22 €
- Citroën Jumpy
- HB-730-TZ
- 0,21 €
- Peugeot Partner
- FT-219-RB
- 0,18 €
- Factures à vérifier
- 3
- Total Énergies
- Karim B. · il y a 4 min
- 68,40 €
- Norauto
- Sara M. · hier
- 214,90 €
- Intermarché carburant
- Inès D. · hier
- 54,12 €
- TOTAL ÉNERGIES
- Relais Pantin
- 18/12/2026 17:41
- GAZOLE 37,58 L
- 1,820 €/L
- TOTAL 68,40 €
- TVA 20 % 11,40 €
- CB **** 4512
- Lue automatiquement · à vérifier
- Fournisseur
- Total Énergies, Pantin
- Date
- 18 décembre 2026
- Catégorie
- Carburant · 37,58 L
- Montant TTC
- 68,40 €
- (TVA 11,40 €)
- Véhicule
- Renault Master · GE-482-KL
- Valider la dépense
- Corriger
- Refuser
- La photo est gardée comme justificatif avec la dépense.
- 2
- 3

## 6. Sinistres et amendes

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-sinistres.png` (1440×900).

### Disposition
Fenêtre `.vw` 3 colonnes (200 | 360 | flexible). Col. 3 `.sd` : avis d'amende `.avis` (200px, incliné −1.5°, filet haut 6px bleu `#1F4BB8`), conducteur retrouvé `.who2`, délai de désignation 45 jours `.dl45` (fond `#FFF6E5`, barre `.dl45b` orange `#F5A623`), bouton « Désigner … » en un clic.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- 2
- 3

## 7. Réglages

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-reglages.png` (1440×900).

### Disposition
Fenêtre `.stw` x 230, y 56, 980×720, grille **250px | flexible**, style Réglages Système macOS. Col. 1 `.sts` : compte `.acc` (avatar 40px), liste `.sti` avec pastilles d'icônes colorées `.sic` 22px ; item actif fond bleu `#0A84FF` texte blanc. Col. 2 `.stc` : titre de section `.sth` 56px, groupes `.grp2` (blanc, rayon 12) de lignes `.gr`, interrupteurs `.tgl` 38×22, puces `.chps`, sélecteur `.sel`, lien bleu `.lnk`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:12
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Rappels et notifications
- Rappels par e-mail
- Prévenir avant chaque échéance (contrôle technique, assurance, entretien, permis…)
- Quand prévenir
- 30 jours avant
- 15 jours avant
- 3 jours avant
- ＋
- Heure d'envoi
- 7:30 ⌄
- Relancer chaque lundi
- Tant qu'une échéance dépassée n'est pas régularisée
- Qui reçoit les rappels
- Les gestionnaires
- Hamdi, Claire
- Le conducteur concerné
- Pour son permis, sa visite médicale et le véhicule qui lui est affecté
- Une adresse en plus
- Par exemple le comptable ou le garage partenaire
- Ajouter
- Résumé et notifications
- Résumé de la semaine
- Chaque lundi à 8:00 : échéances, coûts, factures à vérifier
- Facture envoyée par un conducteur
- Anomalie signalée
- Kilométrage non saisi depuis 3 jours
- 2
- 3

## 8. Accueil conducteur (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteur-accueil.png` (1440×900).

### Disposition
Dock réduit à 4 espaces. Fenêtre principale `.cw` x 70, y 70, 760×610 : « Bonjour … » 32px, carte véhicule `.myv` (150px | flexible | pastille), 4 gros boutons `.qc` en grille 2×2 (icône 48px couleur, titre 15px, sous-titre 12.5px), zone de dépôt `.drop` bord pointillé. À droite : « À faire » `.cw2` x 860, y 70, 380×250 ; chiffres du mois `.cw3` x 860, y 340, 380×140 ; notification gestionnaire `.cnf` x 1268, y 70, 160px.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Claire · gestionnaire · il y a 20 min
- RDV pneus confirmé
- Mardi 9 h chez Norauto, laissez les clés à l'accueil.
- 1

## 9. Envoyer une facture (conducteur, ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteur-facture.png` (1440×900).

### Disposition
Même fond que l'accueil conducteur atténué (`.cw.dim` : voile `rgba(240,240,245,.55)`) + **feuille** `.sheet` x 100, y 116, 700px de large, coins bas 16px, fond `rgba(252,252,254,.96)`. Corps en grille **180px | flexible** : reçu `.rcpt.big` (170px) + « Changer la photo », puis formulaire `.shf` (fournisseur, date, catégorie en contrôle segmenté `.segs`, montant, compteur avec focus bleu `.inp.focus`). Pied `.shf2` : boutons. Dessous : « Mes factures » avec statuts.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- Envoyer une facture
- Lue automatiquement · vérifiez avant d'envoyer
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Changer de photo
- Type de dépense
- Carburant
- Entretien
- Pièces
- Péage
- Autre
- Fournisseur
- Total Énergies, Bobigny
- Date
- 19/12/2026
- Litres
- 52,30 L
- Montant TTC
- 94,92 €
- Véhicule
- Ford Transit · EK-115-QP ⌄
- Compteur au moment du plein
- 65 012
- km
- Dernière saisie : 64 905 km
- Commentaire (facultatif)
- Par exemple : plein avant la tournée de Meaux
- La photo est envoyée à Claire avec la dépense.
- Annuler
- Envoyer la facture
- Mes factures
- Total Énergies · 68,40 €
- 18 déc. · validée par Claire
- Norauto · 214,90 €
- 17 déc. · validée par Claire
- Lavage Eurowash · 18 €
- 15 déc. · en attente de vérification
- 1

# Mobile (iPhone 410×864, écran utile 390×844)

Structure commune : voir DESIGN.md §6. La phrase en italique sous chaque titre est la **légende de présentation** (intention de l'écran, non affichée dans l'app).

## M1. Accueil gestionnaire (mobile)

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-accueil.png`.

Disposition : titre large `.mh` (34px/700) + avatar rond 38px, carte de tête en verre `.mhero` (rayon 24), 3 KPI `.mk3`, groupe « urgent » `.mgrp` avec boutons `.mbtn`, carte coût du mois `.mcard` + barre empilée `.mbar`, activité des conducteurs, dock verre `.mdock`.

### Textes dans l'ordre
- 13:12
- Aujourd'hui
- Samedi 19 décembre · Transports Martin
- H
- 2 échéances
- à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Factures à vérifier
- 3
- Urgent
- Contrôle technique
- Renault Master · dépassé de 2 j
- Prendre RDV
- Assurance
- Peugeot Partner · dans 4 jours
- Renouveler
- Ce mois
- 4 236 €
- 0,23 €/km · 12 véhicules
- Carburant
- Assurance
- Entretien
- Réparations
- Activité des conducteurs
- Karim B. a envoyé une facture
- Total Énergies · 68,40 € · lue automatiquement
- Anomalie signalée
- Jumpy · voyant pression pneus
- 2
- 3

## M2. Gestionnaire — Véhicules

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-vehicules.png`. Intention : *La flotte en une liste, ce qui demande une action en couleur.*

### Textes dans l'ordre
- 13:12
- Véhicules
- 12 véhicules
- Plaque, modèle, conducteur
- Tous 12
- À traiter 2
- À l'atelier 1
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Peugeot Partner
- FT-219-RB · Inès D.
- Assurance 4 j
- Citroën Jumpy
- HB-730-TZ · Julien P.
- Vidange bientôt
- Ford Transit
- EK-115-QP · Sara M.
- Pneus 27 j
- Renault Trafic
- GN-904-AC · Yanis K.
- À jour
- Renault Clio
- FV-377-HD · Léa T.
- À jour
- Peugeot 208
- GB-512-SR · Nora B.
- À jour
- 2
- 3

## M3. Gestionnaire — Fiche véhicule

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-fiche-vehicule.png`. Intention : *Alerte et action en tête, deux chiffres, les prochaines échéances.*

### Textes dans l'ordre
- 13:12
- Véhicules
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021
- Contrôle technique dépassé
- depuis 2 jours
- Prendre RDV
- Kilométrage
- 86 420 km
- Coût au km
- 0,41 €
- Prochaines échéances
- Vidange
- à 90 000 km
- Assurance
- 31 mars
- Révision
- juin
- Conducteur
- KB
- Karim B.
- Permis B et C valides
- 2
- 3

## M4. Gestionnaire — Conducteurs

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-conducteurs.png`. Intention : *L'équipe, avec le véhicule de chacun et ce qui demande une action.*

### Textes dans l'ordre
- 13:12
- Conducteurs
- 9 conducteurs
- Nom, véhicule, permis
- Tous 9
- À surveiller 3
- En congé 1
- SM
- Sara M.
- Ford Transit · B, C
- Visite 18 j
- KB
- Karim B.
- Renault Master · B, C
- Amende
- ID
- Inès D.
- Peugeot Partner · B
- À jour
- JP
- Julien P.
- Citroën Jumpy · B
- À jour
- YK
- Yanis K.
- Renault Trafic · B
- À jour
- LT
- Léa T.
- Renault Clio · B
- Permis mars
- MA
- Marc A.
- Toyota Proace · B
- En congé
- 2
- 3

## M5. Gestionnaire — Fiche conducteur

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-fiche-conducteur.png`. Intention : *Les gestes courants en haut (appeler, écrire), permis et activité dessous.*

### Textes dans l'ordre
- 13:12
- Conducteurs
- SM
- Sara Martin
- Ford Transit · active depuis 2022
- Appeler
- Message
- Véhicule
- Visite médicale du permis C
- dans 18 jours · rappel envoyé
- Km ce mois
- 1 840 km
- Carburant
- 412 €
- Permis et qualifications
- Permis B
- 2033
- Permis C · visite
- 6 janv.
- FCO
- mai 2028
- Dernière activité
- Kilométrage saisi
- hier 18:42
- Plein · facture lue
- hier
- 2
- 3

## M6. Gestionnaire — Échéances

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-echeances.png`. Intention : *Bande de la semaine puis liste groupée par urgence.*

### Textes dans l'ordre
- 13:12
- Échéances
- Décembre 2026
- Liste
- Semaine
- Mois
- Lun
- 14
- Mar
- 15
- Mer
- 16
- Jeu
- 17
- Ven
- 18
- Sam
- 19
- Dim
- 20
- En retard
- Contrôle technique
- Renault Master · Karim B.
- +2 j
- Cette semaine
- Assurance
- Peugeot Partner
- 23 déc.
- Ce mois-ci et janvier
- Vidange (estimée)
- Citroën Jumpy
- ~30 déc.
- Visite médicale
- Sara M. · permis C
- 6 janv.
- Pneus hiver
- Ford Transit
- 8 janv.
- 2
- 3

## M7. Gestionnaire — Coûts

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-couts.png`. Intention : *Total, tendance, factures à vérifier, coût au km par véhicule.*

### Textes dans l'ordre
- 13:12
- Coûts
- Décembre 2026
- Mois
- Année
- 4 236 €
- 0,23 €/km
- juil.
- août
- sept.
- oct.
- nov.
- déc.
- 3 factures à vérifier
- lues automatiquement
- Coût au km par véhicule
- Master
- 0,41 €
- Iveco
- 0,29 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Partner
- 0,18 €
- 2
- 3

## M8. Gestionnaire — Facture à vérifier

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-facture-a-verifier.png`. Intention : *Photo, champs lus, un bouton pour valider.*

### Textes dans l'ordre
- 13:12
- Coûts
- Facture de Karim B.
- Total Énergies · il y a 4 min
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Lue automatiquement · à vérifier
- Fournisseur
- Total Énergies
- Date
- 19 déc. 2026
- Catégorie
- Carburant · 52,3 L
- Montant TTC
- 94,92 €
- Véhicule
- Renault Master
- Valider la dépense
- Corriger
- 2
- 3

## M9. Gestionnaire — Amende

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-amende.png`. Intention : *Le conducteur est retrouvé tout seul, il reste à confirmer.*

### Textes dans l'ordre
- 13:12
- Amendes et sinistres
- Excès de vitesse
- Avis du 12 déc. · 135 €
- Montant
- 135 €
- Minoré
- 90 €
- Points
- 1
- KB
- Karim B. conduisait
- Renault Master, le 12 déc. à 08:47
- À désigner avant le 26 janvier
- 45 jours pour désigner le conducteur.
- Dossier
- Lieu
- A86 · Nanterre
- Vitesse
- 87 km/h · limite 70
- Avis
- N° 2026 1234 5678
- Désigner Karim B.
- 2
- 3

## M10. Gestionnaire — Réglages

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-reglages.png`. Intention : *Comme les Réglages de l'iPhone : une liste, puis un écran par réglage.*

### Textes dans l'ordre
- 13:12
- Réglages
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Abonnement
- Sécurité
- 2
- 3

## M11. Conducteur — Accueil conducteur

Capture : `docs/maquettes/ecrans/mobile-conducteur-accueil.png`. Intention : *Son véhicule et quatre gros boutons : tout se fait en deux appuis.*

### Textes dans l'ordre
- 13:12
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- À faire
- Visite médicale du permis C
- Avant le 6 janvier
- Pneus hiver
- Mardi 22 déc. à 9 h · Norauto
- 1

## M12. Conducteur — Saisir le kilométrage

Capture : `docs/maquettes/ecrans/mobile-conducteur-kilometrage.png`. Intention : *Un gros chiffre, un clavier numérique, la différence avec hier.*

### Textes dans l'ordre
- 13:12
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- Annuler
- Kilométrage
- 65 012
- km
- +107 km depuis hier
- Dernière saisie : 64 905 km, hier à 18:42
- Enregistrer
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 0
- ⌫

## M13. Conducteur — Ajouter un plein

Capture : `docs/maquettes/ecrans/mobile-conducteur-plein.png`. Intention : *Quatre champs, la facture en option.*

### Textes dans l'ordre
- 13:12
- Annuler
- Plein
- Gazole
- Essence
- Électrique
- Litres
- 52,30 L
- Montant TTC
- 94,92 €
- Compteur
- 65 012 km
- Station
- Total Énergies
- Ajouter la facture en photo
- Enregistrer le plein
- Consommation calculée : 9,1 L/100 km

## M14. Conducteur — Photographier une facture

Capture : `docs/maquettes/ecrans/mobile-conducteur-photo-facture.png`. Intention : *Le cadre se cale sur la facture, un seul appui.*

### Textes dans l'ordre
- 13:12
- Annuler
- Facture
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Posez la facture à plat, bien éclairée
- ⚡

## M15. Conducteur — Facture lue

Capture : `docs/maquettes/ecrans/mobile-conducteur-facture-lue.png`. Intention : *Tout est pré-rempli, seul le compteur est à vérifier.*

### Textes dans l'ordre
- 13:12
- Annuler
- Envoyer la facture
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Lue automatiquement
- 94,92 €
- Total Énergies · 19 déc.
- Carburant
- Entretien
- Autre
- Véhicule
- Ford Transit
- Litres
- 52,30 L
- Compteur
- 65 012 km
- Envoyer la facture
- Votre gestionnaire la vérifie, la photo est conservée.

## M16. Conducteur — Signaler une anomalie

Capture : `docs/maquettes/ecrans/mobile-conducteur-anomalie.png`. Intention : *Catégorie, une phrase, des photos, la gravité.*

### Textes dans l'ordre
- 13:12
- Annuler
- Signaler une anomalie
- Voyant
- Carrosserie
- Pneus
- Mécanique
- Autre
- Voyant pression des pneus allumé depuis ce matin.
- Pouvez-vous rouler ?
- Oui
- À voir vite
- Non
- Véhicule
- Ford Transit
- Compteur
- 65 012 km
- Envoyer à mon gestionnaire
- Claire, votre gestionnaire, est prévenue tout de suite.

## M17. Conducteur — Mon véhicule et mes documents

Capture : `docs/maquettes/ecrans/mobile-conducteur-mon-vehicule.png`. Intention : *Tout ce qu'il faut avoir sur soi lors d'un contrôle.*

### Textes dans l'ordre
- 13:12
- Mon véhicule
- Ford Transit · EK-115-QP
- Visite médicale
- avant le 6 janvier
- Documents du véhicule
- Carte grise
- Disponible hors ligne
- Attestation d'assurance
- Valable jusqu'au 31 mars
- Contrôle technique
- Valable jusqu'en juin 2027
- Mes documents
- Permis de conduire
- B, C
- Carte conducteur
- Valable jusqu'en sept. 2027
- 1

# Phase 1 — écrans ajoutés (validés le 19 décembre 2026)

Écrans absents des premières maquettes, dessinés ensuite dans le même style et **validés par Hamdi**, y compris la règle de mot de passe (**12 caractères minimum, au moins une lettre et un chiffre**). Mêmes règles que le reste : valeurs dans DESIGN.md, icônes dans DESIGN-ICONES.md. Nouveaux composants : voir DESIGN.md §5.11 et §6.1.

## P1. Connexion (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-connexion.png` (1440×900).

### Disposition
Pas de dock avant la connexion. Barre de menus réduite à « Prime Fleet » et la date. Fenêtre en verre `.auth` 440px, x 500, y 150 : barre de titre (feux + « Connexion »), logo 72px, titre 26px/700, sous-titre 14px gris, champs `.inp.l` (hauteur 38, rayon 9), champ actif avec focus bleu + lien « Afficher », bouton noir pleine largeur 42px (« Se connecter »), pied 12.5px avec lien bleu.

### Textes dans l'ordre
- Prime Fleet
- Sam. 19 déc. 13:20
- Connexion
- Bienvenue sur Prime Fleet
- Connectez-vous à l'espace de votre entreprise.
- Adresse e-mail
- hamdi@transports-martin.fr
- Mot de passe
- ●●●●●●●●●●●
- Afficher
- Se connecter
- Pas encore d'espace ?
- Créer le compte de mon entreprise

## P2. Inscription (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-inscription.png` (1440×900).

### Disposition
Même fenêtre `.auth`, 560px, x 440, y 62, contenu aligné à gauche : logo 52px + titre, deux groupes (`.gt` « Votre entreprise », « Vous, premier gestionnaire »), grille 2 colonnes Prénom/Nom, règles de mot de passe `.rules` (pastille verte `#34C759` + coche blanche quand la règle est remplie, pastille vide bordée `#C7C7CC` sinon), bouton noir pleine largeur.

### Textes dans l'ordre
- Prime Fleet
- Sam. 19 déc. 13:20
- Créer mon espace
- Créez l'espace de votre entreprise
- Deux minutes. Vous ajouterez ensuite vos véhicules et vos conducteurs.
- Votre entreprise
- Nom de l'entreprise
- Transports Martin
- Vous, premier gestionnaire
- Prénom
- Hamdi
- Nom
- Souissi
- Adresse e-mail professionnelle
- hamdi@transports-martin.fr
- Mot de passe
- ●●●●●●●●●●●●●
- Afficher
- 12 caractères minimum
- Au moins une lettre et un chiffre
- Créer mon espace
- En continuant, vous acceptez les conditions d'utilisation.
- Déjà un espace ?
- Se connecter

## P3. Changement de mot de passe obligatoire (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-mot-de-passe-obligatoire.png` (1440×900).

### Disposition
Fenêtre `.auth` 460px, x 490, y 110. Pastille d'icône 60×60 rayon 17 dégradé `#FFD36B→#F5A623` (cadenas blanc), titre, texte, trois champs, trois règles, bouton noir, lien « Se déconnecter ». Barre de menus avec le nom du conducteur. Écran **bloquant** : aucune autre page n'est accessible.

### Textes dans l'ordre
- Prime Fleet
- Karim Benali
- Sam. 19 déc. 13:20
- Mot de passe
- Choisissez votre mot de passe
- Le mot de passe temporaire remis par votre gestionnaire ne sert qu'une fois. Choisissez le vôtre pour continuer.
- Mot de passe temporaire
- ●●●●●●●●●●●●
- Nouveau mot de passe
- ●●●●●●●●●●●●●●
- Afficher
- Confirmer le nouveau mot de passe
- ●●●●●●●●●●●●●●
- 12 caractères minimum
- Au moins une lettre et un chiffre
- Différent du mot de passe temporaire
- Enregistrer et continuer
- Se déconnecter

## P4. Accueil du gestionnaire, espace vide (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-accueil-vide.png` (1440×900).

### Disposition
Barre de menus et dock gestionnaire complets, **sans badge**. Une fenêtre en verre x 330, y 90, 780×620 : titre 32px, sous-titre, trois cartes d'étape `.stp` (rond numéroté 34px : noir si active, gris sinon ; titre 15px/700 ; texte 12.5px gris ; bouton à droite). L'étape 3 est grisée (`.off`, opacité .7) avec « Après le premier véhicule ». Pied `.wfoot`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Prime Fleet
- Bienvenue, Hamdi
- L'espace de Transports Martin est prêt. Trois gestes et plus aucune échéance ne vous échappe.
- 1
- Ajoutez votre premier véhicule
- Plaque, modèle, kilométrage : une minute.
- ＋ Ajouter un véhicule
- 2
- Ajoutez vos conducteurs
- Chacun reçoit un mot de passe temporaire pour se connecter.
- ＋ Ajouter un conducteur
- 3
- Renseignez les échéances
- Contrôle technique, assurance, entretien : les rappels partent tout seuls.
- Après le premier véhicule
- 0 véhicule · 0 conducteur
- Vous pouvez tout faire plus tard.

## P5. Conducteurs, liste vide (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-conducteurs-vide.png` (1440×900).

### Disposition
Fenêtre `.vw` 3 colonnes identique à Conducteurs, tous compteurs à 0. Colonne centrale : état vide `.emp` (rond gris 64px avec icône « équipe », titre 17px, texte 13px gris, bouton noir). Colonne de droite : texte gris centré `.emp.r`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 0
- Actifs
- 0
- En congé
- 0
- Sans véhicule
- 0
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- Aucun conducteur
- Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application sur son téléphone.
- ＋ Ajouter un conducteur
- La fiche d'un conducteur apparaîtra ici : véhicule, permis, activité.

## P6. Accueil du conducteur, sans véhicule (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteur-accueil-sans-vehicule.png` (1440×900).

### Disposition
Même fenêtre `.cw` que l'accueil conducteur, hauteur 560 : carte « Aucun véhicule affecté » (icône camionnette grise sur fond `rgba(0,0,0,.05)`), 4 gros boutons à **opacité .45**, zone de dépôt à opacité .55. Fenêtre « À faire » (190px de haut) avec « Rien à faire pour le moment. ». Dock conducteur.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Julien Roche
- Sam. 19 déc. 13:20
- Prime Fleet
- Bonjour Julien
- Samedi 19 décembre.
- Aucun véhicule affecté
- Votre gestionnaire doit vous en affecter un. Vous pourrez alors saisir le kilométrage, les pleins et les factures.
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Disponible dès qu'un véhicule vous est affecté.
- À faire
- Rien à faire pour le moment.

## P7. Nouveau conducteur (feuille) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-nouveau-conducteur.png` (1440×900).

### Disposition
La fenêtre Conducteurs vide est voilée (`.dimw` : `rgba(240,240,245,.55)`). Feuille macOS `.sheet` x 330, y 116, 780px, rayon 16 : titre 18px, grille 2×2 de champs, champ « Véhicule affecté » avec valeur grisée `#AEAEB2` et chevron, aide 11px, pied avec « Annuler » (secondaire) et « Créer le conducteur » (noir).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 0
- Actifs
- 0
- En congé
- 0
- Sans véhicule
- 0
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- Aucun conducteur
- Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application sur son téléphone.
- ＋ Ajouter un conducteur
- La fiche d'un conducteur apparaîtra ici : véhicule, permis, activité.
- Nouveau conducteur
- Prénom
- Julien
- Nom
- Roche
- Adresse e-mail
- julien.roche@transports-martin.fr
- Téléphone (facultatif)
- 06 12 34 56 78
- Véhicule affecté (facultatif)
- Aucun pour l'instant
- ⌄
- Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l'étape suivante.
- Annuler
- Créer le conducteur

## P8. Mot de passe temporaire (affiché une fois) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-mot-de-passe-temporaire.png` (1440×900).

### Disposition
Même feuille, deuxième état : pastille de succès verte 48px (coche blanche), titre 18px, texte, **boîte du mot de passe** `.pbox` (fond blanc, rayon 12, `SF Mono` 26px/600, espacement .04em, bouton « Copier » avec icône), encart orange `.dl45` « Affiché une seule fois », bouton « Terminé ». Le mot de passe s'affiche en 3 groupes de 4 caractères. La même feuille sert à la **réinitialisation** (seul le titre change : « Nouveau mot de passe pour … »).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 0
- Actifs
- 0
- En congé
- 0
- Sans véhicule
- 0
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- Aucun conducteur
- Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application sur son téléphone.
- ＋ Ajouter un conducteur
- La fiche d'un conducteur apparaîtra ici : véhicule, permis, activité.
- Mot de passe temporaire
- Compte créé pour Julien Roche
- Voici son mot de passe temporaire. Il se connectera avec julien.roche@transports-martin.fr.
- Kp7m Q4xR 2vWt
- Copier
- Affiché une seule fois
- Notez-le ou transmettez-le maintenant. Julien devra choisir son propre mot de passe à sa première connexion. Si vous le perdez, vous pourrez en générer un nouveau depuis sa fiche.
- Terminé

## Mobile (410×864)

Sans dock avant la connexion ; les écrans à feuille utilisent `.sheetm` (fond opaque `#F6F6FA`). Champs `.mfi` : fond blanc, rayon 14, étiquette 11.5px grise au-dessus de la valeur 16px ; champ actif : liseré `0 0 0 2px rgba(10,132,255,.55)`.

## PM1. Connexion (mobile)

Capture : `docs/maquettes/ecrans/mobile-connexion.png`.

### Textes dans l'ordre
- 13:20
- Bienvenue sur Prime Fleet
- Connectez-vous à l'espace de votre entreprise.
- Adresse e-mail
- hamdi@transports-martin.fr
- Mot de passe
- ●●●●●●●●●●●
- Afficher
- Se connecter
- Pas encore d'espace ?
- Créer le compte de mon entreprise

## PM2. Inscription (mobile)

Capture : `docs/maquettes/ecrans/mobile-inscription.png`.

### Textes dans l'ordre
- 13:20
- Connexion
- Créer mon espace
- Deux minutes, puis vos véhicules et conducteurs.
- Votre entreprise
- Nom de l'entreprise
- Transports Martin
- Vous, premier gestionnaire
- Prénom
- Hamdi
- Nom
- Souissi
- E-mail professionnel
- hamdi@transports-martin.fr
- Mot de passe
- ●●●●●●●●●●●●●
- Afficher
- 12 caractères minimum
- Au moins une lettre et un chiffre
- Créer mon espace
- En continuant, vous acceptez les conditions d'utilisation.

## PM3. Mot de passe obligatoire (mobile)

Capture : `docs/maquettes/ecrans/mobile-mot-de-passe-obligatoire.png`.

### Textes dans l'ordre
- 13:20
- Choisissez votre mot de passe
- Le mot de passe temporaire ne sert qu'une fois. Choisissez le vôtre pour continuer.
- Mot de passe temporaire
- ●●●●●●●●●●●●
- Nouveau mot de passe
- ●●●●●●●●●●●●●●
- Afficher
- Confirmer
- ●●●●●●●●●●●●●●
- 12 caractères minimum
- Au moins une lettre et un chiffre
- Différent du mot de passe temporaire
- Enregistrer et continuer
- Se déconnecter

## PM4. Accueil du gestionnaire, espace vide (mobile)

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-accueil-vide.png`.

### Textes dans l'ordre
- 13:20
- Bienvenue
- Samedi 19 décembre · Transports Martin
- H
- Trois gestes et vos échéances sont
- suivies
- Rien n'est encore enregistré : commencez par un véhicule.
- Pour démarrer
- 1
- Ajoutez votre premier véhicule
- Plaque, modèle, kilométrage.
- Ajouter un véhicule
- 2
- Ajoutez vos conducteurs
- Mot de passe temporaire pour chacun.
- Ajouter un conducteur
- 3
- Renseignez les échéances
- Disponible après le premier véhicule.

## PM5. Conducteurs, liste vide (mobile)

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-conducteurs-vide.png`.

### Textes dans l'ordre
- 13:20
- Conducteurs
- Aucun conducteur
- Nom, véhicule, permis
- Aucun conducteur
- Ajoutez votre équipe : chacun reçoit un mot de passe temporaire pour installer l'application.
- Ajouter un conducteur

## PM6. Accueil du conducteur, sans véhicule (mobile)

Capture : `docs/maquettes/ecrans/mobile-conducteur-accueil-sans-vehicule.png`.

### Textes dans l'ordre
- 13:20
- Bonjour Julien
- Samedi 19 décembre
- JR
- Aucun véhicule
- Votre gestionnaire doit vous en affecter un.
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- À faire
- Rien à faire pour le moment.

## PM7. Nouveau conducteur (mobile)

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-nouveau-conducteur.png`.

### Textes dans l'ordre
- 13:20
- Conducteurs
- Aucun conducteur
- Annuler
- Nouveau conducteur
- Prénom
- Julien
- Nom
- Roche
- E-mail
- julien.roche@transports-martin.fr
- Téléphone (facultatif)
- 06 12 34 56 78
- Véhicule affecté (facultatif)
- Aucun pour l'instant
- ⌄
- Un mot de passe temporaire sera créé. Vous le verrez une seule fois, à l'étape suivante.
- Créer le conducteur

## PM8. Mot de passe temporaire (réinitialisation) (mobile)

Capture : `docs/maquettes/ecrans/mobile-mot-de-passe-temporaire.png`.

### Textes dans l'ordre
- 13:20
- Conducteurs
- KB
- Karim B.
- Renault Master · permis B, C
- Mot de passe réinitialisé
- Nouveau mot de passe pour Karim B.
- L'ancien ne fonctionne plus. Voici le mot de passe temporaire :
- Kp7m Q4xR 2vWt
- Copier le mot de passe
- Affiché une seule fois
- Transmettez-le maintenant. Karim choisira son propre mot de passe à sa prochaine connexion.
- Terminé

# Phase 2 — écrans et états ajoutés (validés le 19 décembre 2026)

Écrans demandés au démarrage du développement de la phase 2 (véhicules, documents, affectations), dessinés dans le style validé puis **validés par Hamdi**. Nouveaux composants : DESIGN.md §5.12 et §6.2. Les fiches « réduites » **remplacent** les fiches complètes pour la phase 2 : les onglets et cartes des phases suivantes (échéances, entretiens, coûts, sinistres, activité) ne sont à ajouter qu'avec leur phase.

## Q1. Véhicules, liste vide (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-vehicules-vide.png` (1440×900).

### Disposition
Fenêtre `.vw` 3 colonnes (200 | 360 | flexible) de Véhicules, tous les compteurs à 0. Colonne centrale : état vide `.emp` (rond gris 64px, icône camionnette, titre, texte, bouton noir « ＋ Ajouter un véhicule »). Colonne de droite : texte gris centré.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 0
- En service
- 0
- En atelier
- 0
- Sans conducteur
- 0
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Aucun véhicule
- Ajoutez votre premier véhicule : plaque, modèle, kilométrage. Vous pourrez ensuite l'affecter à un conducteur et y joindre ses documents.
- ＋ Ajouter un véhicule
- La fiche d'un véhicule apparaîtra ici : conducteur, documents, historique.

## Q2. Nouveau véhicule (feuille) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-nouveau-vehicule.png` (1440×900).

### Disposition
Liste vide voilée (`.dimw`). Feuille `.sheet` x 330, y 100, 780px : grille 3 colonnes (plaque, marque, modèle), grille 3 colonnes (**Version (facultatif)** séparée du modèle, année, kilométrage actuel), deux contrôles segmentés `.segs` (Type ; Carburant), puis numéro de série (facultatif) et « Conducteur (facultatif) » (valeur grisée, chevron), aide 11px, pied « Annuler » / « Ajouter le véhicule » (noir). Le champ plaque a le focus bleu.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 0
- En service
- 0
- En atelier
- 0
- Sans conducteur
- 0
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Aucun véhicule
- Ajoutez votre premier véhicule : plaque, modèle, kilométrage. Vous pourrez ensuite l'affecter à un conducteur et y joindre ses documents.
- ＋ Ajouter un véhicule
- La fiche d'un véhicule apparaîtra ici : conducteur, documents, historique.
- Nouveau véhicule
- Plaque d'immatriculation
- GC-221-LV
- Marque
- Toyota
- Modèle
- Proace
- Version (facultatif)
- Long 2.0 D-4D 120 ch
- Année
- 2022
- Kilométrage actuel
- 48 300 km
- Type
- Utilitaire
- Voiture
- Poids lourd
- Carburant
- Diesel
- Essence
- Électrique
- Hybride
- Numéro de série (facultatif)
- Facultatif
- Conducteur (facultatif)
- Aucun pour l'instant
- ⌄
- Vous pourrez changer le conducteur plus tard : l'historique des affectations est conservé.
- Annuler
- Ajouter le véhicule

## Q3. Modifier le véhicule (feuille) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-modifier-vehicule.png` (1440×900).

### Disposition
Même feuille, champs remplis, avec en plus le contrôle segmenté **« Statut » (En service / En atelier)** à côté du conducteur. Pied : lien rouge « Archiver le véhicule » (`#D11F2B`, 13px/600) à gauche, « Annuler » (secondaire) et « Enregistrer » (noir) à droite. Fond : liste complète voilée.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier le véhicule
- Plaque d'immatriculation
- GE-482-KL
- Marque
- Renault
- Modèle
- Master
- Version (facultatif)
- L2H2 135 ch
- Année
- 2021
- Kilométrage actuel
- 86 420 km
- Type
- Utilitaire
- Voiture
- Poids lourd
- Carburant
- Diesel
- Essence
- Électrique
- Hybride
- Statut
- En service
- En atelier
- Conducteur (facultatif)
- Karim B.
- ⌄
- Numéro de série (facultatif)
- VF1MAFVL6M1234567
- Archiver le véhicule
- Annuler
- Enregistrer

## Q4. Fiche véhicule, version réduite (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-fiche-vehicule-reduite.png` (1440×900).

### Disposition
Fenêtre `.vw` 3 colonnes (200 | 360 | flexible) de Véhicules, liste de 5 véhicules (ligne sélectionnée noire). Fiche : boutons « Modifier » et « Changer de conducteur » (plus de « ＋ Dépense »), illustration, nom 26px, plaque, puce « En service » seule, **trois onglets seulement : Aperçu · Documents · Affectations**, 3 cartes (Kilométrage, Conducteur, Documents), deux encadrés (Caractéristiques, Affectations), rangée de documents. Aucune carte ni onglet de coûts, échéances, entretiens ou sinistres.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Kilométrage
- 86 420 km
- Mis à jour par le gestionnaire le 18 déc.
- Conducteur
- KB
- Karim B.
- depuis le 4 mars 2025
- Documents
- 4
- dernier ajout le 12 déc.
- Caractéristiques
- Type
- Utilitaire
- Carburant
- Diesel
- Année
- 2021
- Numéro de série
- VF1MAFVL6M1234567
- Affectations
- Karim B.
- 4 mars 2025 → en cours
- Inès D.
- 12 janv. 2024 → 3 mars 2025
- Sara M.
- 2 sept. 2022 → 11 janv. 2024
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance
- JPG
- Contrôle technique 2024
- JPG
- Constat du 3 nov.
- ＋ Ajouter

## Q5. Fiche véhicule, onglet Documents (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-fiche-vehicule-documents.png` (1440×900).

### Disposition
Même fiche, onglet « Documents » actif (soulignement noir). Encadré blanc : titre « Documents du véhicule » + bouton noir « ＋ Ajouter un document », puis lignes `.ln.dr` (pastille de format `.dx` rouge `#E5202E` pour PDF, indigo `#5E5CE6` pour JPG ; nom 13.5px/700 ; métadonnées 11.5px `#8E8E93` ; lien bleu « Ouvrir »). Note 11.5px sous l'encadré.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Documents du véhicule
- ＋ Ajouter un document
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- Ouvrir
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. 2026 · 1,4 Mo
- Ouvrir
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. 2026 · 860 Ko
- Ouvrir
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. 2026 · 2,1 Mo
- Ouvrir
- PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.

## Q6. Ajouter un document (feuille) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-ajouter-document.png` (1440×900).

### Disposition
Fiche voilée. Feuille 700px x 370, y 100. Zone de dépôt `.dz` : bord pointillé 2px `rgba(0,0,0,.18)`, rayon 14, fond `rgba(255,255,255,.6)`, rond bleu clair 48px avec icône « envoi », titre 15px/700, lien bleu, mention 12.5px. Dessous : Type de document (liste) et Date d'expiration (facultative), Nom affiché, pied « Annuler » / « Ajouter le document ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Documents du véhicule
- ＋ Ajouter un document
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- Ouvrir
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. 2026 · 1,4 Mo
- Ouvrir
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. 2026 · 860 Ko
- Ouvrir
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. 2026 · 2,1 Mo
- Ouvrir
- PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.
- Ajouter un document
- Glissez un fichier ici
- ou
- choisissez-le sur votre ordinateur
- PDF, JPG ou PNG · 10 Mo maximum
- Type de document
- Assurance
- ⌄
- Date d'expiration (facultative)
- 31 mars 2027
- Nom affiché
- Attestation d'assurance 2027
- Annuler
- Ajouter le document

## Q7. Ajouter un document, envoi en cours (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-ajouter-document-envoi.png` (1440×900).

### Disposition
Même feuille. La zone devient une carte `.dz.fl` : pastille de format, nom du fichier, « 1,4 Mo · envoi en cours, 62 % », croix grise, **barre de progression** `.pbar` (hauteur 6px, rayon 3, remplissage `#0A84FF`). Bouton principal grisé `.btn.off` (fond `rgba(0,0,0,.12)`, texte `#8E8E93`) libellé « Envoi… ». « Annuler » reste actif.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Documents du véhicule
- ＋ Ajouter un document
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- Ouvrir
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. 2026 · 1,4 Mo
- Ouvrir
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. 2026 · 860 Ko
- Ouvrir
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. 2026 · 2,1 Mo
- Ouvrir
- PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.
- Ajouter un document
- PDF
- assurance-2027.pdf
- 1,4 Mo · envoi en cours, 62 %
- Type de document
- Assurance
- ⌄
- Date d'expiration (facultative)
- 31 mars 2027
- Nom affiché
- Attestation d'assurance 2027
- Annuler
- Envoi…

## Q8. Ajouter un document, fichier trop lourd (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-ajouter-document-erreur.png` (1440×900).

### Disposition
Même feuille. Zone en erreur `.dz.er` : bord pointillé `#D11F2B`, fond `#FDECEA`, rond rouge pâle avec triangle d'alerte rouge, titre `#B0221B`, explication 12.5px `#6C6C70`, lien bleu « Choisir un autre fichier ». Bouton principal grisé. **Même zone pour « Format non accepté »** (texte : voir la capture mobile).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Documents du véhicule
- ＋ Ajouter un document
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- Ouvrir
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. 2026 · 1,4 Mo
- Ouvrir
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. 2026 · 860 Ko
- Ouvrir
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. 2026 · 2,1 Mo
- Ouvrir
- PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.
- Ajouter un document
- Fichier trop lourd
- « assurance-scan.pdf » fait 14,2 Mo. La limite est de 10 Mo par fichier.
- Choisir un autre fichier
- Type de document
- Assurance
- ⌄
- Date d'expiration (facultative)
- 31 mars 2027
- Nom affiché
- Attestation d'assurance 2027
- Annuler
- Ajouter le document

## Q9. Aperçu d'un document (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-apercu-document.png` (1440×900).

### Disposition
Feuille 760px x 340, y 100 : à gauche l'aperçu `.prev` (300px, fond `rgba(0,0,0,.05)`, page blanche `.pg1` avec ombre `0 6px 16px rgba(0,0,0,.15)`), à droite un encadré de métadonnées (Type, Format, Ajouté le, Ajouté par, Expiration) puis « Télécharger » (noir, icône) et « Supprimer » (secondaire, texte rouge). Pied : « Fermer ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Documents du véhicule
- ＋ Ajouter un document
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- Ouvrir
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. 2026 · 1,4 Mo
- Ouvrir
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. 2026 · 860 Ko
- Ouvrir
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. 2026 · 2,1 Mo
- Ouvrir
- PDF, JPG ou PNG, 10 Mo maximum par fichier. Les photos sont nettoyées de leur localisation avant d'être conservées.
- Aperçu du document
- CERTIFICAT D'IMMATRICULATION
- Carte grise
- Type
- Carte grise
- Format
- PDF · 214 Ko
- Ajouté le
- 4 mars 2025
- Ajouté par
- Hamdi
- Expiration
- —
- Télécharger
- Supprimer
- Fermer

## Q10. Changer de conducteur et historique (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-changer-conducteur.png` (1440×900).

### Disposition
Feuille 700px x 370, y 70. Carte « Conducteur actuel » (avatar, nom, depuis quand), champs « Nouveau conducteur » (liste) et « À partir du » (date, focus bleu), aide 11px qui annonce la clôture de l'affectation précédente, titre `.gt` « Historique des affectations » + encadré : une ligne par affectation (point vert = en cours, gris = terminée, dates `début → fin`). Pied : « Annuler » / « Changer de conducteur ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Karim B.
- 4 mars 2025 → en cours
- Inès D.
- 12 janv. 2024 → 3 mars 2025
- Sara M.
- 2 sept. 2022 → 11 janv. 2024
- Changer de conducteur
- KB
- Conducteur actuel : Karim B.
- Affecté depuis le 4 mars 2025 · permis B et C
- Nouveau conducteur
- Sara Martin · permis B, C
- ⌄
- À partir du
- 19 décembre 2026
- L'affectation de Karim B. se terminera le 18 décembre. Sara M. quitte la Ford Transit, qui n'aura plus de conducteur.
- Historique des affectations
- Karim B.
- 4 mars 2025 → en cours
- Inès D.
- 12 janv. 2024 → 3 mars 2025
- Sara M.
- 2 sept. 2022 → 11 janv. 2024
- Annuler
- Changer de conducteur

## Q11. Fiche conducteur, version réduite (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-fiche-conducteur-reduite.png` (1440×900).

### Disposition
Fenêtre Conducteurs 3 colonnes (liste de 4 conducteurs avec avatars colorés). Fiche : boutons « Modifier » et « Affecter un véhicule » (noir), grand avatar 96px, coordonnées, puces « Active depuis 2022 » et « Application installée », **onglets : Aperçu · Permis et qualifications · Documents · Affectations**, 3 cartes (Véhicule affecté, Permis, Documents), encadrés « Permis et qualifications » (sans point de couleur) et « Affectations », documents.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- SM
- Sara M.
- Ford Transit · B, C
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- LP
- Léo P.
- Toyota Proace · B
- Modifier
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Documents
- Affectations
- Véhicule affecté
- Ford Transit
- F
- EK-115-QP
- depuis janv. 2024
- Permis
- B · C
- valides
- Documents
- 4
- dernier ajout le 3 déc.
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Permis C
- valide jusqu'en 2031
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Affectations
- Ford Transit
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Documents
- JPG
- Permis recto
- JPG
- Permis verso
- PDF
- Attestation FCO
- PDF
- Carte conducteur
- ＋ Ajouter

## Q12. Modifier le conducteur, permis et qualifications (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-modifier-conducteur.png` (1440×900).

### Disposition
Feuille 700px x 370, y 70 : prénom/nom, e-mail/téléphone, contrôle segmenté **« Disponibilité » (Actif / En congé)** sous les coordonnées, puis groupe « Permis » en **puces interrupteurs** `.pchip` (hauteur 30, min 44px, rayon 15 ; actif noir/blanc ; inactif `rgba(0,0,0,.06)`), groupe « Qualifications » (encadré blanc : nom, date d'expiration, icônes crayon et croix 14px `#8E8E93`, lien « ＋ Ajouter une qualification »). Pied : lien rouge « Désactiver ce conducteur » à gauche, « Annuler » et « Enregistrer ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- SM
- Sara M.
- Ford Transit · B, C
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- LP
- Léo P.
- Toyota Proace · B
- Modifier
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Documents
- Affectations
- Véhicule affecté
- Ford Transit
- F
- EK-115-QP
- depuis janv. 2024
- Permis
- B · C
- valides
- Documents
- 4
- dernier ajout le 3 déc.
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Permis C
- valide jusqu'en 2031
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Affectations
- Ford Transit
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Documents
- JPG
- Permis recto
- JPG
- Permis verso
- PDF
- Attestation FCO
- PDF
- Carte conducteur
- ＋ Ajouter
- Modifier le conducteur
- Prénom
- Sara
- Nom
- Martin
- Adresse e-mail
- sara.martin@transports-martin.fr
- Téléphone
- 06 12 34 56 78
- Disponibilité
- Actif
- En congé
- Permis
- B
- C
- CE
- D
- Qualifications
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- ＋ Ajouter une qualification
- Désactiver ce conducteur
- Annuler
- Enregistrer

## Q13. Archiver le véhicule (confirmation) (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-archiver-vehicule.png` (1440×900).

### Disposition
Fiche voilée + **alerte macOS** `.alr` x 520, y 300, 400px, rayon 16, fond `rgba(252,252,254,.96)` : pastille d'icône 52px dégradé ambre (icône archive blanche), titre 16px/700, explication 12.5px (la conséquence est dite, l'action est réversible), deux boutons égaux : « Annuler » (secondaire) et « Archiver » en **rouge `#D11F2B`** (`.btn.dng`, seul usage d'un bouton plein rouge).

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- Iveco Daily
- EZ-668-MN · Inès D.
- Ford Transit
- EK-115-QP · Sara M.
- Toyota Proace
- GC-221-LV · Léo P.
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Affectations
- Kilométrage
- 86 420 km
- Mis à jour par le gestionnaire le 18 déc.
- Conducteur
- KB
- Karim B.
- depuis le 4 mars 2025
- Documents
- 4
- dernier ajout le 12 déc.
- Caractéristiques
- Type
- Utilitaire
- Carburant
- Diesel
- Année
- 2021
- Numéro de série
- VF1MAFVL6M1234567
- Affectations
- Karim B.
- 4 mars 2025 → en cours
- Inès D.
- 12 janv. 2024 → 3 mars 2025
- Sara M.
- 2 sept. 2022 → 11 janv. 2024
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance
- JPG
- Contrôle technique 2024
- JPG
- Constat du 3 nov.
- ＋ Ajouter
- Archiver la Renault Master ?
- Le véhicule disparaît des listes. Son historique et ses documents sont conservés, et l'affectation de Karim B. se termine aujourd'hui. Vous pourrez le restaurer.
- Annuler
- Archiver

## Q14. Accueil du conducteur avec véhicule (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteur-accueil-avec-vehicule.png` (1440×900).

### Disposition
Menu « Fichier · Mon véhicule · Aide ». Fenêtre `.cw` (hauteur 560) : « Bonjour … », carte véhicule (illustration, nom, plaque, kilométrage et mise à jour par le gestionnaire, pastille grise « Affecté depuis … »), encadré « Documents du véhicule » (lignes avec pastille de format, nom, précision, lien « Ouvrir »). Fenêtre « Mes documents » `.cw2` à droite. **Aucun bouton d'action (kilométrage, plein, facture, anomalie).** Dock conducteur à 3 espaces + Réglages.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Aide
- Sara Martin
- Sam. 19 déc. 13:20
- Prime Fleet
- Bonjour Sara
- Samedi 19 décembre.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · mis à jour par votre gestionnaire le 18 déc.
- Affecté depuis janv. 2024
- Documents du véhicule
- PDF
- Carte grise
- Ford Transit
- Ouvrir
- PDF
- Attestation d'assurance
- Valable jusqu'au 31 mars 2027
- Ouvrir
- JPG
- Contrôle technique
- Dernier passage en 2025
- Ouvrir
- Mes documents
- JPG
- Permis recto
- Ouvrir
- JPG
- Permis verso
- Ouvrir
- PDF
- Attestation FCO
- Ouvrir

## Q15. Accueil du gestionnaire, étapes 1 et 2 faites (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-gestionnaire-accueil-etapes-faites.png` (1440×900).

### Disposition
Même fenêtre que l'accueil vide (x 330, y 90, 780×620). Titre « Votre flotte prend forme ». Étapes faites `.stp.done` : rond vert `#34C759` 34px avec coche blanche, titre, détail, lien bleu à droite. Étape 3 grisée « Bientôt disponible ». Pied : « 1 véhicule · 1 conducteur » et bouton noir « ＋ Ajouter un véhicule ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Prime Fleet
- Votre flotte prend forme
- Il ne manque plus que les échéances pour que rien ne vous échappe.
- Premier véhicule ajouté
- Renault Master · GE-482-KL
- Voir les véhicules
- Premier conducteur ajouté
- Karim B. · mot de passe temporaire remis
- Voir les conducteurs
- 3
- Renseignez les échéances
- Contrôle technique, assurance, entretien : les rappels partent tout seuls.
- Bientôt disponible
- 1 véhicule · 1 conducteur
- ＋ Ajouter un véhicule

## Mobile (410×864)

Mêmes composants mobiles que DESIGN.md §6 ; feuilles `.sheetm` (fond opaque `#F6F6FA`) ; alerte d'archivage au style iOS (voir DESIGN.md §6.2).

## QM1. Véhicules, liste vide (mobile)

Capture : `docs/maquettes/ecrans/mobile-vehicules-vide.png`. Intention : *Un message, un bouton.*

### Textes dans l'ordre
- 13:30
- Véhicules
- Aucun véhicule
- Plaque, modèle, conducteur
- Aucun véhicule
- Ajoutez votre premier véhicule : plaque, modèle, kilométrage.
- Ajouter un véhicule

## QM2. Nouveau véhicule, avec la version (mobile)

Capture : `docs/maquettes/ecrans/mobile-nouveau-vehicule.png`. Intention : *Modèle et version sont deux champs.*

### Textes dans l'ordre
- 13:30
- Véhicules
- Aucun véhicule
- Annuler
- Nouveau véhicule
- Plaque d'immatriculation
- GC-221-LV
- Marque
- Toyota
- Modèle
- Proace
- Version (facultatif)
- Long 2.0 D-4D 120 ch
- Utilitaire
- Voiture
- Poids lourd
- Diesel
- Essence
- Élec.
- Hybride
- Année
- 2022
- Kilométrage
- 48 300 km
- Conducteur (facultatif)
- Aucun pour l'instant
- ⌄
- Ajouter le véhicule

## QM3. Modifier le véhicule, avec le statut (mobile)

Capture : `docs/maquettes/ecrans/mobile-modifier-vehicule.png`. Intention : *Statut : En service ou En atelier.*

### Textes dans l'ordre
- 13:30
- Véhicules
- 12 véhicules
- Annuler
- Modifier le véhicule
- Plaque d'immatriculation
- GE-482-KL
- Marque
- Renault
- Modèle
- Master
- Version (facultatif)
- L2H2 135 ch
- Utilitaire
- Voiture
- Poids lourd
- Diesel
- Essence
- Élec.
- Hybride
- Statut
- En service
- En atelier
- Année
- 2021
- Kilométrage
- 86 420 km
- Conducteur
- Karim B.
- ⌄
- Enregistrer
- Archiver le véhicule

## QM4. Fiche véhicule, version réduite (mobile)

Capture : `docs/maquettes/ecrans/mobile-fiche-vehicule-reduite.png`. Intention : *Conducteur, kilométrage, documents : rien des phases suivantes.*

### Textes dans l'ordre
- 13:30
- Véhicules
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021
- Kilométrage
- 86 420 km
- Documents
- 4
- Conducteur
- KB
- Karim B.
- depuis le 4 mars 2025
- Documents
- Voir les 4 documents
- Caractéristiques
- Type
- Utilitaire
- Numéro de série
- VF1MAF…4567

## QM5. Documents du véhicule (mobile)

Capture : `docs/maquettes/ecrans/mobile-documents-vehicule.png`. Intention : *Liste, ouverture d'un appui, + pour ajouter.*

### Textes dans l'ordre
- 13:30
- Renault Master
- Documents
- 4 documents
- PDF
- Carte grise
- Ajouté le 4 mars 2025 · 214 Ko
- PDF
- Attestation d'assurance
- Ajouté le 12 déc. · 1,4 Mo
- JPG
- Contrôle technique 2024
- Ajouté le 9 déc. · 860 Ko
- JPG
- Constat du 3 nov.
- Ajouté le 3 nov. · 2,1 Mo
- PDF, JPG ou PNG, 10 Mo maximum.

## QM6. Ajouter un document, format refusé (mobile)

Capture : `docs/maquettes/ecrans/mobile-ajouter-document-format-refuse.png`. Intention : *Erreur écrite en clair, avec la sortie proposée.*

### Textes dans l'ordre
- 13:30
- Documents
- Annuler
- Ajouter un document
- Format non accepté
- « scan.heic » n'est pas pris en charge. Utilisez un PDF, une photo JPG ou PNG.
- Choisir un autre fichier
- Type de document
- Assurance
- ⌄
- Date d'expiration (facultative)
- 31 mars 2027
- Nom affiché
- Attestation d'assurance 2027
- Ajouter le document

## QM7. Ajouter un document, envoi en cours (mobile)

Capture : `docs/maquettes/ecrans/mobile-ajouter-document-envoi.png`. Intention : *Barre de progression, bouton grisé.*

### Textes dans l'ordre
- 13:30
- Documents
- Annuler
- Ajouter un document
- PDF
- assurance-2027.pdf
- 1,4 Mo · envoi en cours, 62 %
- Type de document
- Assurance
- ⌄
- Date d'expiration (facultative)
- 31 mars 2027
- Nom affiché
- Attestation d'assurance 2027
- Envoi…

## QM8. Aperçu d'un document (mobile)

Capture : `docs/maquettes/ecrans/mobile-apercu-document.png`. Intention : *Le fichier s'ouvre dans l'application.*

### Textes dans l'ordre
- 13:30
- Documents
- Carte grise
- Fermer
- CERTIFICAT D'IMMATRICULATION
- Format
- PDF · 214 Ko
- Ajouté le
- 4 mars 2025
- Ajouté par
- Hamdi
- Télécharger
- Supprimer

## QM9. Affecter un véhicule (mobile)

Capture : `docs/maquettes/ecrans/mobile-affecter-vehicule.png`. Intention : *Depuis la fiche conducteur ; même feuille que « Changer de conducteur ».*

### Textes dans l'ordre
- 13:30
- Conducteurs
- Annuler
- Affecter un véhicule
- SM
- Sara Martin
- Véhicule actuel : Ford Transit
- Nouveau véhicule
- Toyota Proace · GC-221-LV
- ⌄
- À partir du
- 19 décembre 2026
- L'affectation à la Ford Transit se terminera le 18 décembre.
- Historique des affectations
- Ford Transit
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Affecter le véhicule

## QM10. Fiche conducteur, version réduite (mobile)

Capture : `docs/maquettes/ecrans/mobile-fiche-conducteur-reduite.png`. Intention : *Contact, permis, véhicule, documents.*

### Textes dans l'ordre
- 13:30
- Conducteurs
- SM
- Sara Martin
- Ford Transit · active depuis 2022
- Appeler
- Message
- Véhicule
- Permis et qualifications
- Permis B
- 2033
- Permis C
- 2031
- FCO
- mai 2028
- Véhicule
- Ford Transit
- EK-115-QP · depuis janv. 2024
- Documents
- Voir les 4 documents

## QM11. Modifier le conducteur, avec la disponibilité (mobile)

Capture : `docs/maquettes/ecrans/mobile-modifier-conducteur.png`. Intention : *Actif ou En congé.*

### Textes dans l'ordre
- 13:30
- Sara Martin
- Annuler
- Modifier le conducteur
- Prénom
- Sara
- Nom
- Martin
- E-mail
- sara.martin@transports-martin.fr
- Téléphone
- 06 12 34 56 78
- Disponibilité
- Actif
- En congé
- Permis
- B
- C
- CE
- D
- Qualifications
- FCO
- mai 2028 ›
- Carte conducteur
- sept. 2027 ›
- Enregistrer
- Désactiver ce conducteur

## QM12. Archiver le véhicule (mobile)

Capture : `docs/maquettes/ecrans/mobile-archiver-vehicule.png`. Intention : *Alerte iOS : la conséquence est dite, le bouton destructif est rouge.*

### Textes dans l'ordre
- 13:30
- Véhicules
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021
- Archiver la Renault Master ?
- Le véhicule disparaît des listes. Son historique et ses documents sont conservés, et l'affectation de Karim B. se termine aujourd'hui. Vous pourrez le restaurer.
- Annuler
- Archiver

## QM13. Accueil du conducteur avec véhicule (mobile)

Capture : `docs/maquettes/ecrans/mobile-conducteur-accueil-avec-vehicule.png`. Intention : *Sans les actions de la phase 5 : véhicule et documents à montrer.*

### Textes dans l'ordre
- 13:30
- Bonjour Sara
- Samedi 19 décembre
- SM
- Ford Transit
- F
- EK-115-QP
- 64 905 km · mis à jour par votre gestionnaire le 18 déc.
- Documents du véhicule
- PDF
- Carte grise
- Ford Transit
- PDF
- Attestation d'assurance
- Valable jusqu'au 31 mars 2027
- JPG
- Contrôle technique
- Dernier passage en 2025
- Mes documents
- JPG
- Permis
- Recto et verso
- PDF
- Attestation FCO
- Valable jusqu'en mai 2028

## QM14. Accueil du gestionnaire, étapes 1 et 2 faites (mobile)

Capture : `docs/maquettes/ecrans/mobile-gestionnaire-accueil-etapes-faites.png`. Intention : *Les étapes faites se cochent en vert.*

### Textes dans l'ordre
- 13:30
- Bienvenue
- Samedi 19 décembre · Transports Martin
- H
- Votre flotte prend
- forme
- 1 véhicule et 1 conducteur. Il ne manque plus que les échéances.
- Pour démarrer
- Premier véhicule ajouté
- Renault Master · GE-482-KL
- Premier conducteur ajouté
- Karim B.
- 3
- Renseignez les échéances
- Bientôt disponible.

## Q16. Conducteurs, filtres de la barre latérale (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteurs-filtres.png` (1440×900).

### Disposition
Fenêtre Conducteurs 3 colonnes. Barre latérale en trois groupes : **Équipe** (Tous les conducteurs, Actifs, En congé avec point orange, Sans véhicule avec point gris), **Permis** (Permis B, C, CE, D), **Archive** (Désactivés). Chaque item a son compteur à droite (`b`, `#8E8E93`) ; l'item actif a le fond `rgba(0,0,0,.08)`. Fiche réduite à droite.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 6
- Permis CE
- 1
- Permis D
- 0
- Archive
- Désactivés
- 2
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- SM
- Sara M.
- Ford Transit · B, C
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- En congé
- LP
- Léo P.
- Toyota Proace · B
- MR
- Marc R.
- Sans véhicule · B
- Modifier
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Documents
- Affectations
- Véhicule affecté
- Ford Transit
- F
- EK-115-QP
- depuis janv. 2024
- Permis
- B · C
- valides
- Documents
- 4
- dernier ajout le 3 déc.
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Permis C
- valide jusqu'en 2031
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Affectations
- Ford Transit
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Documents
- JPG
- Permis recto
- JPG
- Permis verso
- PDF
- Attestation FCO
- PDF
- Carte conducteur
- ＋ Ajouter

## Q17. Conducteurs, filtre « En congé » (ordinateur)

Capture : `docs/maquettes/ecrans/ordinateur-conducteurs-filtre-conge.png` (1440×900).

### Disposition
Même fenêtre, item « En congé » actif, titre de la colonne centrale « En congé », une seule ligne dont le texte d'état « En congé » est orange (`.nx.a`, `#B26A00`). La fiche affiche la puce orange « En congé » (`.chip.a2`) à la place de « Active depuis … ».

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 6
- Permis CE
- 1
- Permis D
- 0
- Archive
- Désactivés
- 2
- En congé
- ＋ Conducteur
- Nom, véhicule, permis
- ID
- Inès D.
- Iveco Daily · B
- En congé
- Modifier
- Affecter un véhicule
- ID
- Inès Dubois
- 06 12 34 56 78
- ines.dubois@transports-martin.fr
- En congé
- Application installée
- Aperçu
- Permis et qualifications
- Documents
- Affectations
- Véhicule affecté
- Iveco Daily
- F
- EZ-668-MN
- depuis janv. 2024
- Permis
- B · C
- valides
- Documents
- 4
- dernier ajout le 3 déc.
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Permis C
- valide jusqu'en 2031
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Affectations
- Iveco Daily
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Documents
- JPG
- Permis recto
- JPG
- Permis verso
- PDF
- Attestation FCO
- PDF
- Carte conducteur
- ＋ Ajouter

## QM15. Conducteurs, filtres (mobile)

Capture : `docs/maquettes/ecrans/mobile-conducteurs-filtres.png`.

### Textes dans l'ordre
- 13:30
- Conducteurs
- 9 conducteurs
- Nom, véhicule, permis
- Tous 9
- Actifs 8
- En congé 1
- Sans véhicule 1
- Permis ⌄
- Désactivés 2
- SM
- Sara M.
- Ford Transit · B, C
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- En congé
- LP
- Léo P.
- Toyota Proace · B
- MR
- Marc R.
- Sans véhicule · B
- NB
- Nadia B.
- Peugeot Partner · B
- TG
- Tom G.
- Citroën Jumpy · B, C

## QM16. Conducteurs, filtre « En congé » (mobile)

Capture : `docs/maquettes/ecrans/mobile-conducteurs-filtre-conge.png`.

### Textes dans l'ordre
- 13:30
- Conducteurs
- 1 conducteur en congé
- Nom, véhicule, permis
- Tous 9
- Actifs 8
- En congé 1
- Sans véhicule 1
- Permis ⌄
- Désactivés 2
- ID
- Inès D.
- Iveco Daily · B
- En congé

## QM17. Conducteurs, filtre « Permis » (mobile)

Capture : `docs/maquettes/ecrans/mobile-conducteurs-filtre-permis.png`.

### Textes dans l'ordre
- 13:30
- Conducteurs
- 9 conducteurs
- Nom, véhicule, permis
- Tous 9
- Actifs 8
- En congé 1
- Sans véhicule 1
- Permis ⌄
- Désactivés 2
- SM
- Sara M.
- Ford Transit · B, C
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- En congé
- LP
- Léo P.
- Toyota Proace · B
- MR
- Marc R.
- Sans véhicule · B
- NB
- Nadia B.
- Peugeot Partner · B
- TG
- Tom G.
- Citroën Jumpy · B, C
- Permis
- Tous les permis
- ✓
- Permis B
- 9
- Permis C
- 6
- Permis CE
- 1
- Permis D
- 0
- Annuler

# Phase 3 : échéances et alertes (validée le 19/12/2026)

Source : onglet « Phase 3 » de `docs/maquettes/source/maquettes.html` (20 écrans ordinateur, 18 mobile). Priorité en cas de doute : capture > source html > ce guide. Les données sont des exemples ; les libellés fixes sont repris tels quels. Interdit d'utiliser des attributs `style` en ligne (CSP `style-src 'self'`) : classes CSS uniquement.

## R1. Accueil du gestionnaire avec les échéances (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-01.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Aujourd'hui
- ＋ Échéance
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules en atelier
- 1
- Faites ce mois
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Marquer fait
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · rendez-vous mardi 22 déc. à 9:00
- RDV pris
- Marquer fait
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Rendez-vous pris
- Pneus hiver · Ford Transit
- Mardi 22 déc. à 9:00 · Norauto Bobigny
- Révision · Iveco Daily
- Lundi 4 janv. à 14:00 · Garage Renault Pantin
- 2

## R2. Échéances, vue Liste (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-02.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Toutes les échéances
- Liste
- Mois
- Année
- ＋ Échéance
- En retard
- Contrôle technique · Renault Master
- GE-482-KL · Karim B.
- jeu. 17 déc.
- Dépassé de 2 j
- Cette semaine
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- mer. 23 déc.
- Dans 4 jours
- Pneus hiver · Ford Transit
- EK-115-QP · Sara M.
- mar. 22 déc.
- RDV à 9:00
- Ce mois-ci et janvier
- Vidange (estimée) · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- vers le 30 déc.
- Dans 590 km
- Visite médicale · Sara M.
- Permis C
- mer. 6 janv.
- Dans 18 jours
- Révision · Iveco Daily
- EZ-668-MN · Inès D.
- lun. 4 janv.
- RDV à 14:00
- Faites ce mois
- Extincteur · Renault Master
- GE-482-KL
- 15 déc.
- Fait
- Pneus · Renault Trafic
- GN-904-AC
- 11 déc.
- Fait
- Révision · Renault Clio
- FV-377-HD
- 9 déc.
- Fait
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Dépassé depuis 2 jours
- Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre 

## R3. Échéances, vue Année (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-03.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- 2027
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Janvier
- L
- M
- M
- J
- V
- S
- D
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- 31
- 4 échéances
- Février
- L
- M
- M
- J
- V
- S
- D
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 1 échéance
- Mars
- L
- M
- M
- J
- V
- S
- D
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- 31
- 3 échéances
- Avril
- L
- M
- M
- J
- V
- S
- D
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- 1 échéance
- Mai
- L
- M
- M
- J
- V
- S
- D
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 29
- 3

## R4. Échéances, aucune échéance (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-04.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 0
- Assurance
- 0
- Entretien
- 0
- Pneus
- 0
- Permis et visites
- 0
- Équipements
- 0
- Statut
- En retard
- 0
- Sous 30 jours
- 0
- Faites ce mois
- 0
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Toutes les échéances
- Liste
- Mois
- Année
- ＋ Échéance
- Aucune échéance
- Ajoutez le contrôle technique, l'assurance ou l'entretien d'un véhicule, ou le permis d'un conducteur. Les rappels partiront tout seuls.
- ＋ Ajouter une échéance
- Le détail d'une échéance apparaîtra ici : rappels, historique, justificatif.

## R5. Nouvelle échéance (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-05.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Dépassé depuis 2 jours
- Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30 jours avant
- 17 nov.
- 15 jours avant
- 2 déc.
- 3 jours avant
- 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Centre
- Autosur Pantin
- PDF
- PV contrôle 2024
- ＋ Joindre le nouveau PV
- Nouvelle échéance
- Pour
- Un véhicule
- Un conducteur
- Véhicule
- Renault Master · GE-4

## R6. Prendre rendez-vous (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-06.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Dépassé depuis 2 jours
- Prévu le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30 jours avant
- 17 nov.
- 15 jours avant
- 2 déc.
- 3 jours avant
- 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Centre
- Autosur Pantin
- PDF
- PV contrôle 2024
- ＋ Joindre le nouveau PV
- Prendre rendez-vous
- Contrôle technique · Renault Master
- Date
- Lundi 21 décembre 2026

## R7. Échéance avec rendez-vous pris (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-07.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 14:00 CT Master
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Rendez-vous lundi 21 décembre à 14:00
- Autosur Pantin · pris par Hamdi le 19 déc. Le contrôle reste dépassé : le véhicule ne doit pas circuler d'ici là.
- Marquer comme fait
- Modifier le rendez-vous
- Reporter
- Rappels
- 3 jours avant
- 14 déc.
- Veille du rendez-vous
- 20 déc. à 7:30
- Relance du lundi
- suspendue
- Historique
- Rendez-vous pris par Hamdi
- 19 déc.
- Dernier contrôle · favorable
- 17 déc. 2024
- PDF
- PV contrôle 2024
- 2

## R8. Marquer comme fait (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-08.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 14:00 CT Master
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Contrôle technique
- Renault Master
- F
- GE-482-KL
- Karim B.
- Rendez-vous lundi 21 décembre à 14:00
- Autosur Pantin · pris par Hamdi le 19 déc. Le contrôle reste dépassé : le véhicule ne doit pas circuler d'ici là.
- Marquer comme fait
- Modifier le rendez-vous
- Reporter
- Rappels
- 3 jours avant
- 14 déc.
- Veille du rendez-vous
- 20 déc. à 7:30
- Relance du lundi
- suspendue
- Historique
- Rendez-vous pris par Hamdi
- 19 déc.
- Dernier contrôle · favorable
- 17 déc. 2024
- PDF
- PV contrôle 2024
- Marquer comme fait
- Contrôle technique · Renault Master
- Fait le 

## R9. Reporter une échéance (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-09.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Types
- Contrôle technique
- 12
- Assurance
- 12
- Entretien
- 18
- Pneus
- 6
- Permis et visites
- 4
- Équipements
- 5
- Statut
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Rappels par e-mail
- 30, 15 et 3 jours avant, au gestionnaire et au conducteur.
- Modifier
- Décembre 2026
- Liste
- Mois
- Année
- ‹
- Aujourd'hui
- ›
- ＋ Échéance
- Lun.
- Mar.
- Mer.
- Jeu.
- Ven.
- Sam.
- Dim.
- 7
- 8
- 9
- Révision Clio
- 10
- 11
- Pneus Trafic
- 12
- 13
- 14
- 15
- Extincteur
- 16
- 17
- CT Master
- 18
- 19
- 20
- 21
- 22
- 23
- Assurance
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- Vidange Jumpy
- 31
- 1 janv.
- 2
- 3
- 4
- 5
- 6
- Visite Sara
- 7
- 8
- Pneus Transit
- 9
- 10
- Assurance
- Peugeot Partner
- F
- FT-219-RB
- Inès D.
- Dans 4 jours
- Contrat AXA Pro à renouveler avant le mercredi 23 décembre.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30 jours avant
- 23 nov.
- 15 jours avant
- 8 déc.
- Reporter l'échéance
- Prévue le mercredi 23 décembre 2026
- Assurance · Peugeot Partner
- Nouvelle date
- Dimanche 31 janvier 2027
- ⌄
- Motif (obligatoire)
- L'assureur prolonge la couverture par avenant jusqu'à fin janvier, la nouvelle attestation arrive à ce moment-là.
- Justificatif (facultatif)
- PDF
- avenant-axa-pro.pdf
- 186 Ko

## R10. Fiche véhicule, onglet Échéances (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-10.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Iveco Daily
- EZ-668-MN · Inès D.
- À jour
- Ford Transit
- EK-115-QP · Sara M.
- Pneus dans 20 j
- Toyota Proace
- GC-221-LV · Léo P.
- À jour
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Vidange dans 590 km
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Échéances
- Affectations
- Échéances du véhicule
- ＋ Échéance
- Contrôle technique
- Tous les 2 ans · RDV le 21 déc. à 14:00
- 17 déc. 2026
- Dépassé de 2 j
- Vidange
- Tous les 30 000 km
- à 90 000 km
- Dans 3 580 km
- Assurance
- AXA Pro · tous les ans
- 31 mars 2027
- Dans 3 mois
- Révision
- Tous les ans
- juin 2027
- Dans 6 mois
- Extincteur
- Tous les ans
- 15 déc. 2027
- À jour
- Historique
- Extincteur vérifié · Sicli
- 15 déc. 2026 · PDF
- Assurance reportée · avenant AXA
- 2 avr. 2026 · PDF
- Contrôle technique · favorable
- 17 déc. 2024 · PDF
- 2

## R11. Fiche conducteur avec ses échéances (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-11.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 6
- Permis CE
- 1
- Permis D
- 0
- Archive
- Désactivés
- 2
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis
- SM
- Sara M.
- Ford Transit · B, C
- Visite dans 18 j
- KB
- Karim B.
- Renault Master · B, C
- ID
- Inès D.
- Iveco Daily · B
- En congé
- LP
- Léo P.
- Toyota Proace · B
- MR
- Marc R.
- Sans véhicule · B
- Modifier
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Documents
- Affectations
- Visite médicale du permis C dans 18 jours
- À faire avant le mercredi 6 janvier. Sara a reçu un rappel le 7 déc.
- Prendre rendez-vous
- Véhicule affecté
- Ford Transit
- F
- EK-115-QP depuis janv. 2024
- Permis
- B · C
- valides
- Documents
- 4
- dernier ajout le 3 déc.
- Permis et qualifications
- Permis B
- valide jusqu'en 2033
- Visite médicale (permis C)
- 6 janv. 2027 · dans 18 j
- Permis C
- valide jusqu'en 2031
- FCO (formation continue)
- mai 2028
- Carte conducteur
- sept. 2027
- Affectations
- Ford Transit
- janv. 2024 → en cours
- Iveco Daily
- sept. 2022 → déc. 2023
- Documents
- JPG
- Permis rect

## R12. Réglages, Rappels et notifications (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-12.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Sécurité
- ‹
- Rappels et notifications
- Rappels par e-mail
- Prévenir avant chaque échéance (contrôle technique, assurance, entretien, permis…)
- Quand prévenir
- 30 jours avant
- 15 jours avant
- 3 jours avant
- ＋
- Heure d'envoi
- 7:30 ⌄
- Relancer chaque lundi
- Tant qu'une échéance dépassée n'est pas régularisée
- Rappel la veille d'un rendez-vous
- Quand un rendez-vous a été pris pour l'échéance
- Qui reçoit les rappels
- Les gestionnaires
- Hamdi, Claire
- Le conducteur concerné
- Pour son permis, sa visite médicale et le véhicule qui lui est affecté
- Une adresse en plus
- compta@transports-martin.fr
- Modifier
- Vérifier
- M'envoyer un e-mail d'essai
- Dernier rappel envoyé ce matin à 7:30 · 3 e-mails
- Envoyer

## R13. Réglages, Types d'échéances (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-13.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Sécurité
- ‹
- Types d'échéances
- La fréquence sert à proposer la prochaine échéance quand vous en marquez une comme faite. Un type désactivé disparaît du calendrier et des rappels.
- Véhicules
- Contrôle technique
- Obligatoire, le véhicule ne doit pas circuler sans
- Tous les 2 ans ⌄
- Assurance
- Renouvellement du contrat
- Tous les ans ⌄
- Entretien
- Vidange, révision : selon la date ou le kilométrage
- 30 000 km ou 1 an ⌄
- Pneus
- Montage été et hiver
- Deux fois par an ⌄
- Équipements
- Extincteur, trousse de secours, chronotachygraphe
- Tous les ans ⌄
- Conducteurs
- Permis et visites
- Visite médicale, FCO, carte conducteur
- Selon le document ⌄
- Vos types
- Lavage intérieur
- Ajouté par Hamdi
- Tous les 3 mois ⌄
- ＋ Ajouter un type

## R14. E-mail de rappel avant l'échéance (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-14.png`.

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- ven. 18 déc.
- Contrôle technique dépassé · Renault Master
- Le contrôle technique du Renault Master est dépassé depuis hier…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 14 déc. 2026 à 7:30
- À : Hamdi
- Contrôle technique du Renault Master dans 3 jours
- Prime Fleet
- Contrôle technique dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire avant le jeudi 17 décembre.
- Véhicule
- Renault Master · GE-482-KL
- Conducteur
- Karim B.
- Échéance
- Jeudi 17 décembre 2026
- Dernier contrôle
- 17 déc. 2024 · Autosur Pantin
- Ouvrir l'échéance
- Rendez-vous pris ou contrôle déjà fait ? Indiquez-le dans Prime Fleet et les rappels s'arrêtent.
- Transports Martin · Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.
- Régler les rappels

## R15. E-mail de relance, échéance dépassée (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-15.png`.

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- ven. 18 déc.
- Contrôle technique dépassé · Renault Master
- Le contrôle technique du Renault Master est dépassé depuis hier…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 18 déc. 2026 à 7:30
- À : Hamdi
- Contrôle technique dépassé · Renault Master
- Prime Fleet
- Contrôle technique dépassé
- Le contrôle technique du Renault Master devait être fait le jeudi 17 décembre. Le véhicule ne doit plus circuler sans contrôle valide.
- Véhicule
- Renault Master · GE-482-KL
- Conducteur
- Karim B.
- Dépassé depuis
- 1 jour
- Prendre rendez-vous
- Vous recevrez une relance chaque lundi jusqu'à ce que l'échéance soit faite ou reportée.
- Transports Martin · Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.
- Régler les rappels

## R16. Accueil du conducteur avec « À faire » (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-16.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Aide
- Sara Martin
- Sam. 19 déc. 13:20
- Prime Fleet
- Bonjour Sara
- Samedi 19 décembre.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · mis à jour par votre gestionnaire le 18 déc.
- Affecté depuis janv. 2024
- Documents du véhicule
- PDF
- Carte grise
- Ford Transit
- Ouvrir
- PDF
- Attestation d'assurance
- Valable jusqu'au 31 mars 2027
- Ouvrir
- JPG
- Contrôle technique
- Dernier passage en 2025
- Ouvrir
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Pneus hiver du Ford Transit
- Mardi 22 déc. à 9:00 · Norauto Bobigny
- Mes documents
- JPG
- Permis recto
- Ouvrir
- JPG
- Permis verso
- Ouvrir
- PDF
- Attestation FCO
- Ouvrir

## R17. Véhicules archivés (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-17.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- Archivés
- Plaque, modèle, conducteur…
- Renault Kangoo
- DS-104-AA · archivé le 3 déc.
- Peugeot Expert
- CX-552-PL · archivé en juin
- Restaurer
- Renault Kangoo Van
- F
- DS-104-AA
- Diesel · 2018 · 95 ch
- Archivé
- Archivé le 3 décembre 2026 par Hamdi. Son historique, ses documents et ses échéances sont conservés ; les rappels sont arrêtés.
- Aperçu
- Documents
- Échéances
- Affectations
- Kilométrage
- 182 300 km
- au moment de l'archivage
- Conducteur
- Aucun
- dernier : Marc R., jusqu'au 3 déc.
- Documents
- 3
- conservés
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance 2026
- PDF
- Certificat de cession
- 2

## R18. Restaurer un véhicule (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-18.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- Archivés
- Plaque, modèle, conducteur…
- Renault Kangoo
- DS-104-AA · archivé le 3 déc.
- Peugeot Expert
- CX-552-PL · archivé en juin
- Restaurer
- Renault Kangoo Van
- F
- DS-104-AA
- Diesel · 2018 · 95 ch
- Archivé
- Archivé le 3 décembre 2026 par Hamdi. Son historique, ses documents et ses échéances sont conservés ; les rappels sont arrêtés.
- Aperçu
- Documents
- Échéances
- Affectations
- Kilométrage
- 182 300 km
- au moment de l'archivage
- Conducteur
- Aucun
- dernier : Marc R., jusqu'au 3 déc.
- Documents
- 3
- conservés
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance 2026
- PDF
- Certificat de cession
- Restaurer la Renault Kangoo ?
- Le véhicule revient dans la liste « En service », sans conducteur. Ses échéances reprennent et les rappels repartent.
- Annuler
- Restaurer
- 2

## R19. Nouveau véhicule avec la plaque d'un véhicule archivé (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-19.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Iveco Daily
- EZ-668-MN · Inès D.
- À jour
- Ford Transit
- EK-115-QP · Sara M.
- Pneus dans 20 j
- Toyota Proace
- GC-221-LV · Léo P.
- À jour
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Vidange dans 590 km
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Échéances
- Affectations
- Kilométrage
- 86 420 km
- Mis à jour par le gestionnaire le 18 déc.
- Conducteur
- KB
- Karim B.
- depuis le 4 mars 2025
- Documents
- 4
- dernier ajout le 12 déc.
- Caractéristiques
- Type
- Utilitaire
- Carburant
- Diesel
- Année
- 2021
- Numéro de série
- VF1MAFVL6M1234567
- Affectations
- Karim B.
- 4 mars 2025 → en cours
- Inès D.
- 12 janv. 2024 → 3 mars 2025
- Sara M.
- 2 sept. 2022 → 11 janv. 2024
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance
- JPG
- Contrôle technique 2024
- JPG
- Constat du 3 nov.
- ＋ Ajouter
- Nouveau véhicule
- Plaque d'immatriculation
- DS-104-AA
- Marque
- Marque
- Modèle
- Modèle
- Cette plaque est celle de la Renault

## R20. Restauration impossible, plaque déjà reprise (ordinateur)

Capture : `docs/maquettes/ecrans/phase3-ordinateur-20.png`.

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- Archivés
- Plaque, modèle, conducteur…
- Renault Kangoo
- DS-104-AA · archivé le 3 déc.
- Peugeot Expert
- CX-552-PL · archivé en juin
- Restaurer
- Renault Kangoo Van
- F
- DS-104-AA
- Diesel · 2018 · 95 ch
- Archivé
- Archivé le 3 décembre 2026 par Hamdi. Son historique, ses documents et ses échéances sont conservés ; les rappels sont arrêtés.
- Aperçu
- Documents
- Échéances
- Affectations
- Kilométrage
- 182 300 km
- au moment de l'archivage
- Conducteur
- Aucun
- dernier : Marc R., jusqu'au 3 déc.
- Documents
- 3
- conservés
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance 2026
- PDF
- Certificat de cession
- Impossible de restaurer la Renault Kangoo
- La plaque DS-104-AA est déjà utilisée par le Renault Kangoo E-Tech ajouté le 10 décembre. Changez la plaque de ce véhicule ou archivez-le d'abord.
- Fermer
- 2

## RM1. Accueil du gestionnaire avec les échéances (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-01.png`. Intention : *Le coût du mois et l'activité des conducteurs arriveront avec leurs phases.*

### Textes dans l'ordre
- 13:40
- Aujourd'hui
- Samedi 19 décembre · Transports Martin
- H
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Faites ce mois
- 3
- Urgent
- Contrôle technique
- Renault Master · dépassé de 2 j
- Prendre RDV
- Assurance
- Peugeot Partner · dans 4 jours
- Marquer fait
- Rendez-vous pris
- Pneus hiver
- Ford Transit · mar. 22 déc. à 9:00
- Révision
- Iveco Daily · lun. 4 janv. à 14:00
- 2

## RM2. Échéances, vue Semaine (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-02.png`. Intention : *La bande de la semaine, puis chaque jour avec ses rendez-vous et échéances.*

### Textes dans l'ordre
- 13:40
- Échéances
- Semaine du 21 au 27 déc.
- Liste
- Semaine
- Mois
- Lun
- 21
- Mar
- 22
- Mer
- 23
- Jeu
- 24
- Ven
- 25
- Sam
- 26
- Dim
- 27
- Lundi 21 décembre
- Contrôle technique
- Renault Master · Autosur Pantin
- RDV 14:00
- Mardi 22
- Pneus hiver
- Ford Transit · Norauto Bobigny
- RDV 9:00
- Mercredi 23
- Assurance
- Peugeot Partner · AXA Pro
- Échéance
- Jeudi 24 au dimanche 27
- Rien de prévu.
- 2

## RM3. Échéances, vue Mois (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-03.png`. Intention : *Un point de couleur par échéance, le jour touché se détaille dessous.*

### Textes dans l'ordre
- 13:40
- Échéances
- Décembre 2026
- Liste
- Semaine
- Mois
- L
- M
- M
- J
- V
- S
- D
- 30
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 10
- 11
- 12
- 13
- 14
- 15
- 16
- 17
- 18
- 19
- 20
- 21
- 22
- 23
- 24
- 25
- 26
- 27
- 28
- 29
- 30
- 31
- 1
- 2
- 3
- Jeudi 17 décembre
- Contrôle technique
- Renault Master · Karim B.
- +2 j
- 2

## RM4. Échéances, aucune échéance (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-04.png`. Intention : *Un message, un bouton.*

### Textes dans l'ordre
- 13:40
- Échéances
- Aucune échéance
- Liste
- Semaine
- Mois
- Aucune échéance
- Ajoutez le contrôle technique, l'assurance ou l'entretien d'un véhicule, ou le permis d'un conducteur.
- Ajouter une échéance

## RM5. Détail d'une échéance (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-05.png`. Intention : *L'alerte, les trois actions en gros boutons, puis les rappels et l'historique.*

### Textes dans l'ordre
- 13:40
- Échéances
- Contrôle technique
- Renault Master
- F
- GE-482-KL Karim B.
- Dépassé depuis 2 jours
- Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30, 15 et 3 jours avant
- 17 nov. → 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- 2

## RM6. Prendre rendez-vous (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-06.png`. Intention : *Feuille : une date, une heure, un lieu.*

### Textes dans l'ordre
- 13:40
- Échéances
- Contrôle technique
- Renault Master
- F
- GE-482-KL Karim B.
- Dépassé depuis 2 jours
- Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30, 15 et 3 jours avant
- 17 nov. → 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Annuler
- Rendez-vous
-  
- Contrôle technique · Renault Master
- Date
- Lun. 21 déc.
- Heure
- 14:00
- Lieu
- Autosur Pantin
- Note (facultatif)
- Prévoir 45 minutes
- Prévenir Karim B. par e-mail
- Les relances du lundi s'arrêtent jusqu'au rendez-vous. La veille, un rappel part aux gestionnaires et à Karim B.
- Enregistrer le rendez-vous

## RM7. Marquer comme fait (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-07.png`. Intention : *Justificatif en photo ou PDF, et la prochaine échéance proposée.*

### Textes dans l'ordre
- 13:40
- Échéances
- Contrôle technique
- Renault Master
- F
- GE-482-KL Karim B.
- Dépassé depuis 2 jours
- Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30, 15 et 3 jours avant
- 17 nov. → 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Annuler
- Marquer comme fait
-  
- Contrôle technique · Renault Master
- Fait le
- Lun. 21 déc.
- Kilométrage
- 86 610 km
- Lieu
- Autosur Pantin
- Résultat
- Favorable
- Contre-visite
- Défavorable
- PDF
- pv-controle-2026.pdf
- 412 Ko
- Prochaine échéance : 21 décembre 2028
- Dans 2 ans, comme le prévoit le type. Modifier
- Marquer comme fait

## RM8. Reporter une échéance (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-08.png`. Intention : *Toujours avec un motif, le justificatif est facultatif.*

### Textes dans l'ordre
- 13:40
- Échéances
- Contrôle technique
- Renault Master
- F
- GE-482-KL Karim B.
- Dépassé depuis 2 jours
- Le véhicule ne doit plus circuler sans contrôle valide.
- Prendre rendez-vous
- Marquer comme fait
- Reporter
- Rappels envoyés
- 30, 15 et 3 jours avant
- 17 nov. → 14 déc.
- Relance chaque lundi
- jusqu'au contrôle
- Historique
- Dernier contrôle · favorable
- 17 déc. 2024
- Annuler
- Reporter
-  
- Prévue le mercredi 23 décembre
- Assurance · Peugeot Partner
- Nouvelle date
- Dim. 31 janvier 2027
- ⌄
- Motif (obligatoire)
- L'assureur prolonge la couverture par avenant jusqu'à fin janvier.
- PDF
- avenant-axa-pro.pdf
- facultatif
- Le report est noté dans l'historique avec son motif.
- Reporter au 31 janvier

## RM9. Nouvelle échéance (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-09.png`. Intention : *Pour quoi, quel type, quand. La répétition vient du type.*

### Textes dans l'ordre
- 13:40
- Échéances
- Décembre 2026
- Annuler
- Nouvelle échéance
-  
- Un véhicule
- Un conducteur
- Véhicule
- Renault Master · GE-482-KL
- ⌄
- Type
- Contrôle technique
- ⌄
- À une date
- À un kilométrage
- Date
- Ven. 17 décembre 2027
- ⌄
- Se répète
- Tous les 2 ans
- ⌄
- Les rappels partiront 30, 15 et 3 jours avant, aux gestionnaires et à Karim B.
- Ajouter l'échéance

## RM10. Fiche véhicule avec ses échéances (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-10.png`. Intention : *L'alerte en tête, puis les prochaines échéances.*

### Textes dans l'ordre
- 13:40
- Véhicules
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021
- Contrôle technique dépassé
- RDV lundi 21 déc. à 14:00
- Kilométrage
- 86 420 km
- Documents
- 4
- Échéances
- Contrôle technique
- +2 j
- Vidange
- à 90 000 km
- Assurance
- 31 mars
- Révision
- juin
- Toutes les échéances et l'historique
- 2

## RM11. Réglages, Rappels et notifications (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-11.png`. Intention : *Un écran par réglage, comme sur l'iPhone.*

### Textes dans l'ordre
- 13:40
- Réglages
- Rappels et notifications
- Rappels par e-mail
- Quand prévenir
- 30, 15, 3 j
- Heure d'envoi
- 7:30
- Relancer chaque lundi
- Tant qu'une échéance dépassée n'est pas régularisée
- Rappel la veille d'un rendez-vous
- Qui reçoit les rappels
- Les gestionnaires
- Hamdi, Claire
- Le conducteur concerné
- Permis, visite médicale, son véhicule
- Une adresse en plus
- compta@transports-martin.fr
- M'envoyer un e-mail d'essai

## RM12. Réglages, Types d'échéances (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-12.png`. Intention : *Couleur et fréquence de chaque type.*

### Textes dans l'ordre
- 13:40
- Réglages
- Types d'échéances
- Véhicules
- Contrôle technique
- 2 ans
- Assurance
- 1 an
- Entretien
- 30 000 km
- Pneus
- 2 fois par an
- Équipements
- 1 an
- Conducteurs
- Permis et visites
- Selon le document
- Vos types
- Lavage intérieur
- Désactivé
- ＋ Ajouter un type

## RM13. E-mail de rappel au conducteur (vu dans Mail) (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-13.png`. Intention : *Même modèle que pour le gestionnaire, sans lien vers les réglages.*

### Textes dans l'ordre
- 13:40
- ‹ Boîte de réception
- Prime Fleet
- À : Sara · 7 déc. 2026 à 7:30
- Visite médicale du permis C dans 30 jours
- Prime Fleet
- Visite médicale dans 30 jours
- Bonjour Sara, la visite médicale de votre permis C est à faire avant le mercredi 6 janvier.
- Permis
- C
- À faire avant le
- 6 janvier 2027
- Ouvrir Prime Fleet
- Une fois la visite faite, remettez le certificat à votre gestionnaire.
- Transports Martin · Vous recevez ce rappel parce que vous êtes conducteur dans Prime Fleet.

## RM14. Accueil du conducteur avec « À faire » (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-14.png`. Intention : *Ses échéances et les rendez-vous pris pour son véhicule.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- SM
- Ford Transit
- F
- EK-115-QP
- 64 905 km · mis à jour par votre gestionnaire le 18 déc.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier
- Pneus hiver
- Mardi 22 déc. à 9:00 · Norauto
- Documents du véhicule
- PDF
- Carte grise
- Ford Transit
- PDF
- Attestation d'assurance
- Valable jusqu'au 31 mars 2027
- JPG
- Contrôle technique
- Dernier passage en 2025
- Mes documents
- JPG
- Permis
- Recto et verso
- PDF
- Attestation FCO
- Valable jusqu'en mai 2028

## RM15. Véhicules archivés (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-15.png`. Intention : *Un filtre de plus dans la liste.*

### Textes dans l'ordre
- 13:40
- Véhicules
- 2 véhicules archivés
- Plaque, modèle, conducteur
- Tous 12
- En service 10
- En atelier 1
- Archivés 2
- Renault Kangoo
- DS-104-AA · archivé le 3 déc.
- Peugeot Expert
- CX-552-PL · archivé en juin
- 2

## RM16. Fiche d'un véhicule archivé (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-16.png`. Intention : *En lecture seule, un seul bouton : « Restaurer ».*

### Textes dans l'ordre
- 13:40
- Véhicules
- Renault Kangoo Van
- F
- DS-104-AA
- Diesel · 2018
- Archivé le 3 décembre 2026 par Hamdi. Historique, documents et échéances conservés ; rappels arrêtés.
- Restaurer
- Kilométrage
- 182 300 km
- Documents
- 3
- Documents
- Voir les 3 documents
- 2

## RM17. Restaurer un véhicule (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-17.png`. Intention : *Alerte iOS : la conséquence est dite.*

### Textes dans l'ordre
- 13:40
- Véhicules
- Renault Kangoo Van
- F
- DS-104-AA
- Diesel · 2018
- Archivé le 3 décembre 2026 par Hamdi. Historique, documents et échéances conservés ; rappels arrêtés.
- Restaurer
- Kilométrage
- 182 300 km
- Documents
- 3
- Documents
- Voir les 3 documents
- Restaurer la Renault Kangoo ?
- Le véhicule revient dans la liste, sans conducteur. Ses échéances reprennent et les rappels repartent.
- Annuler
- Restaurer

## RM18. Nouveau véhicule avec la plaque d'un véhicule archivé (mobile)

Capture : `docs/maquettes/ecrans/phase3-mobile-18.png`. Intention : *On propose de restaurer, on peut aussi continuer.*

### Textes dans l'ordre
- 13:40
- Véhicules
- 12 véhicules
- Annuler
- Nouveau véhicule
-  
- Plaque d'immatriculation
- DS-104-AA
- Plaque de la Renault Kangoo Van, archivée le 3 décembre.
- Même véhicule ? Restaurez-le pour retrouver son historique. Sinon, continuez.
- Restaurer la Kangoo
- Marque
- Marque
- Modèle
- Modèle
- Utilitaire
- Voiture
- Poids lourd
- Diesel
- Essence
- Élec.
- Hybride
- Ajouter le véhicule

---

# Phase 4 : coûts et factures

Les 16 écrans ordinateur et les 15 écrans mobile de la phase 4 sont ceux de l'onglet « Phase 4 » des maquettes validées par Hamdi (fichier `phase4.html` de l'artefact des maquettes). Implémentation :

- Ordinateur : fenêtre Coûts (`screens/couts.js`, feuilles dans `couts-feuilles.js`), onglet Coûts de la fiche véhicule, fenêtre « Coût réel » et compteur « Factures à vérifier » de l'accueil (`accueil-couts.js`), Réglages « Catégories de dépenses » et « Lecture des factures » (`reglages-couts.js`).
- Mobile : `screens/couts-mobile.js` (Coûts Mois/Année, menu Ajouter, saisie, lecture en cours, À vérifier, Corriger, illisible, doublon, refus, détail et suppression), bloc coûts de la fiche véhicule, carte « Ce mois » de l'accueil.
- Styles : `public/assets/css/couts.css` (préfixes `pf-ct-` ordinateur, `pf-ctm-` mobile).
- Captures de recette : `docs/captures/tests-phase-4/`.

# Phase 5 : espace conducteur (validée le 19/12/2026)

Source : onglet « Phase 5 » de `docs/maquettes/source/maquettes.html` (le contenu est dans `docs/maquettes/source/phase5.html`, chargé par la page ; ouvrir la page par un serveur web local, par exemple `php -S localhost:8000 -t docs/maquettes/source`). 15 écrans ordinateur, 18 écrans mobile. Priorité en cas de doute : capture > source html > ce guide. Les données sont des exemples ; les libellés fixes sont repris tels quels. Interdit d'utiliser des attributs `style` en ligne (CSP `style-src 'self'`) : classes CSS uniquement.

Les écrans conducteur déjà validés (sections 8, 9 et M11 à M17) ne changent pas. La section « Rappels et notifications » des Réglages reprend la maquette validée n° 7 (interrupteurs « Facture envoyée par un conducteur », « Anomalie signalée », « Kilométrage non saisi depuis 3 jours »). Notifications : dans l'application et par e-mail uniquement, pas de notification push du téléphone.

## S1. Saisir le kilométrage, en feuille (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-01.png`. Intention : *Le bouton « Saisir le kilométrage » ouvre une feuille : un gros chiffre, la différence avec la dernière saisie, la date. La photo du compteur est facultative.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Saisir le kilométrage
- Ford Transit · EK-115-QP
- Compteur du véhicule
- 65 012
- km
- +107 km depuis hier
- Dernière saisie : 64 905 km, hier à 18:42
- Date et heure
- Aujourd'hui, 19:05
- ⌄
- Photo du compteur (facultatif)
- Glissez une photo
- Choisir
- Claire voit le relevé tout de suite.
- Annuler
- Enregistrer
- 1

## S2. Kilométrage à vérifier (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-02.png`. Intention : *Un chiffre inférieur à la dernière saisie, ou plus de 1 500 km d'un coup, est signalé avant l'envoi. Le conducteur corrige, ou envoie quand même et le gestionnaire vérifie.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Saisir le kilométrage
- Ford Transit · EK-115-QP
- Compteur du véhicule
- 56 012
- km
- C'est 8 893 km de moins que votre dernière saisie
- Dernière saisie : 64 905 km, hier à 18:42. Vérifiez le chiffre du compteur. Si le compteur a été changé, envoyez quand même : Claire vérifiera.
- Date et heure
- Aujourd'hui, 19:05
- ⌄
- Photo du compteur (facultatif)
- Glissez une photo
- Choisir
- Annuler
- Envoyer quand même
- Corriger
- 1

## S3. Ajouter un plein, en feuille (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-03.png`. Intention : *Les quatre champs du mobile validé, plus la date. La facture glissée dans la feuille est lue et remplit les champs ; la consommation se calcule avec le compteur.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Ajouter un plein
- Ford Transit · EK-115-QP
- Carburant
- Gazole
- Essence
- Électrique
- Litres
- 52,30 L
- Montant TTC
- 94,92 €
- Compteur
- 65 012
- km
- Dernière saisie : 64 905 km
- Station
- Total Énergies, Bobigny
- Date
- Aujourd'hui, 07:58
- ⌄
- Facture (facultatif)
- Glissez la photo de la facture : elle est lue et jointe au plein.
- Choisir
- Consommation calculée : 9,1 L/100 km
- Annuler
- Enregistrer le plein
- 1

## S4. Signaler une anomalie, en feuille (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-04.png`. Intention : *Catégorie, une phrase, jusqu'à 5 photos, et « Pouvez-vous rouler ? ». Avec « Non », le gestionnaire reçoit aussi un e-mail tout de suite.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Signaler une anomalie
- Ford Transit · EK-115-QP
- Catégorie
- Voyant
- Carrosserie
- Pneus
- Mécanique
- Autre
- Ce que vous constatez
- Voyant pression des pneus allumé depuis ce matin.
- Photos (jusqu'à 5)
- Ajouter
- Pouvez-vous rouler ?
- Oui
- À voir vite
- Non
- Véhicule
- Ford Transit · EK-115-QP
- Compteur
- 65 012 km
- Claire, votre gestionnaire, est prévenue tout de suite.
- Annuler
- Envoyer à mon gestionnaire
- 1

## S5. Facture déposée, lecture en cours (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-05.png`. Intention : *Avant l'écran validé « Envoyer une facture » : la lecture prend de quelques secondes à une minute. Le conducteur peut attendre pour vérifier, ou envoyer tout de suite.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Rétroviseur fissuré signalé
- Pris en charge par Claire le 13 déc.
- Ce mois
- Kilomètres
- 1 840 km
- Pleins
- 6
- Factures envoyées
- 4
- Envoyer une facture
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Changer de photo
- Lecture de la facture…
- De quelques secondes à une minute. Les champs se remplissent tout seuls.
- Type de dépense
- Fournisseur
- Date
- Litres
- Montant TTC
- Claire vérifiera la lecture.
- Annuler
- Envoyer sans attendre
- Envoyer la facture
- 1

## S6. Mon historique (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-06.png`. Intention : *« Mon historique » ouvre une fenêtre : tout ce que le conducteur a envoyé, par jour, avec le statut donné par le gestionnaire. Ici, une facture refusée et son motif.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Mon historique
- Tout
- Kilométrage
- Pleins
- Factures
- Anomalies
- Aujourd'hui
- Kilométrage · 65 012 km
- 19:05 · +107 km
- Anomalie · voyant pression des pneus
- 13:20 · 2 photos
- Prise en charge
- Plein · 52,30 L · 94,92 €
- 07:58 · Total Énergies · facture lue
- À vérifier
- Hier
- Kilométrage · 64 905 km
- 18:42 · +96 km
- Facture · Total Énergies · 68,40 €
- 12:10 · lue automatiquement
- Validée
- Mercredi 16 décembre
- Facture · Restaurant Le Relais · 16,50 €
- 12:40
- Refusée
- Kilométrage · 64 702 km
- 18:30 · +118 km
- Anomalie · rétroviseur fissuré
- 08:05 · 1 photo
- Réglée
- Restaurant Le Relais · 16,50 €
- Envoyée le mercredi 16 décembre à 12:40
- Refusée par Claire le 16 déc.
- Motif : pas une dépense de la flotte. Elle ne compte dans aucun coût.
- LE RELAIS
- Restaurant · Meaux
- 16/12/2026 12:31
- MENU DU JOUR
- CAFÉ
- TOTAL 16,50 €
- TVA 10 % 1,50 €
- Type de dépense
- Autre
- Véhicule
- Ford Transit
- Lue automatiquement
- oui
- Envoyée à
- Claire
- Une erreur de photo ? Envoyez la bonne facture depuis l'accueil, elle repart en vérification.
- 1

## S7. Mon historique, suivi d'une anomalie (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-07.png`. Intention : *Le filtre « Anomalies » et le suivi : envoyée, prise en charge, réglée. La réponse du gestionnaire s'affiche dans le suivi ; un rendez-vous pris apparaît aussi dans « À faire ».*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Mon historique
- Tout
- Kilométrage
- Pleins
- Factures
- Anomalies
- Aujourd'hui
- Anomalie · voyant pression des pneus
- 13:20 · 2 photos
- Prise en charge
- Mercredi 16 décembre
- Anomalie · rétroviseur fissuré
- 08:05 · 1 photo
- Réglée
- Novembre
- Anomalie · bruit au freinage
- 24 nov. · 1 photo
- Réglée
- Voyant pression des pneus
- Signalée aujourd'hui à 13:20 · Ford Transit · 65 012 km
- Votre signalement
- Catégorie
- Voyant
- Ce que vous constatez
- Voyant allumé depuis ce matin
- Pouvez-vous rouler ?
- Oui
- Suivi
- Envoyée à Claire
- Aujourd'hui à 13:20
- Prise en charge par Claire
- Aujourd'hui à 13:42
- Claire
- Merci Sara. RDV mardi 9 h chez Norauto avec les pneus hiver, ils contrôleront la valve.
- Réglée
- Claire la marquera réglée après le passage au garage
- 1

## S8. Mon véhicule (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-08.png`. Intention : *L'icône camion du dock : la version ordinateur de l'écran mobile validé « Mon véhicule et mes documents », avec les échéances du véhicule.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Mon véhicule
- Signaler une anomalie
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Échéances
- Visite médicale du permis C
- avant le 6 janvier
- Pneus hiver
- mardi 22 déc. à 9 h · Norauto
- Assurance
- 31 mars 2027
- Contrôle technique
- juin 2027
- Vidange
- à 75 000 km
- Documents du véhicule
- PDF
- Carte grise
- disponible hors ligne
- PDF
- Attestation d'assurance
- valable jusqu'au 31 mars
- JPG
- Contrôle technique
- valable jusqu'en juin 2027
- Mes documents
- JPG
- Permis de conduire
- B, C
- PDF
- Carte conducteur
- valable jusqu'en sept. 2027
- Les documents s'ouvrent même sans réseau : utile lors d'un contrôle.
- 1

## S9. Accueil du gestionnaire, vue « Activité » (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-09.png`. Intention : *Le segment « Activité » de l'accueil validé : ce qui est à traiter (anomalies, relevés douteux, factures), puis les saisies du jour. Les widgets kilomètres et les notifications validés reviennent à droite.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 anomalies
- signalées aujourd'hui
- 7 conducteurs sur 9 ont saisi leur kilométrage. 4 factures envoyées cette semaine.
- Anomalies ouvertes
- 2
- À vérifier
- 4
- Kilométrage du jour
- 7 / 9
- Pleins cette semaine
- 12
- À traiter
- Anomalie · Renault Master
- Fumée blanche au démarrage · Karim B. · 2 photos
- Ne roule pas
- Ouvrir
- Anomalie · Citroën Jumpy
- Voyant pression des pneus · Julien P. · 2 photos
- À voir vite
- Ouvrir
- Kilométrage à vérifier · Renault Master
- 68 402 km, soit 18 018 km de moins que la veille
- À vérifier
- Vérifier
- Facture · Total Énergies · 68,40 €
- Envoyée par Karim B. · lue automatiquement
- À vérifier
- Vérifier
- Aujourd'hui
- Inès D. a saisi son kilométrage
- Peugeot Partner · 41 288 km (+212 km)
- 08:12
- Sara M. a ajouté un plein
- Ford Transit · 52,30 L · 94,92 € · 9,1 L/100 km
- 07:58
- Pas de saisie depuis 3 jours
- Yanis K. · Renault Trafic
- Relancer
- Envoyé depuis l'application des conducteurs
- Tout l'historique
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €
- 12 véhicules
- Coût moyen
- 0,23 €/km
- Le plus cher
- Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- il y a 4 min
- Karim B. a envoyé une facture
- Total Énergies · 68,40 €
- Lue automatiquement
- il y a 1 h
- Anomalie signalée
- Jumpy : voyant pression pneus, 2 photos
- ce matin
- Inès D. a saisi son km
- Partner · 41 288 km
- 2

## S10. Anomalie reçue (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-10.png`. Intention : *Depuis l'activité ou la notification : les photos, ce que dit le conducteur, et trois gestes. « Prendre rendez-vous » reprend la feuille validée de la phase 3.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances
- à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €
- 12 véhicules
- Coût moyen
- 0,23 €/km
- Le plus cher
- Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- Anomalie · Citroën Jumpy
- À voir vite
- « Voyant pression des pneus allumé depuis ce matin, le pneu arrière droit paraît dégonflé. »
- Signalée par
- Julien P. · aujourd'hui à 12:10
- Véhicule
- Citroën Jumpy · HB-730-TZ
- Compteur
- 29 640 km
- Catégorie
- Voyant
- Peut rouler ?
- À voir vite
- Répondre à Julien
- Par exemple : passe chez Speedy demain matin, c'est réservé.
- Julien voit votre réponse et le statut dans son application.
- Marquer réglée
- Prendre rendez-vous
- Fermer
- Prendre en charge
- 2

## S11. Marquer une anomalie réglée (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-11.png`. Intention : *Ce qui a été fait, et le coût si on le connaît : avec un montant, la dépense s'ajoute aux coûts du véhicule, justificatif compris. Le conducteur est prévenu.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances
- à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €
- 12 véhicules
- Coût moyen
- 0,23 €/km
- Le plus cher
- Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- Marquer l'anomalie réglée
- Citroën Jumpy · voyant pression des pneus
- Date
- Samedi 19 décembre 2026
- ⌄
- Kilométrage (facultatif)
- 29 702 km
- Ce qui a été fait
- Valve du pneu arrière droit changée, pressions refaites
- Coût TTC (facultatif)
- 24,90 €
- Fournisseur
- Speedy Bobigny
- Justificatif (facultatif)
- Glissez la facture : elle est lue et jointe à la dépense.
- Choisir
- Avec un coût, une dépense « Réparations » est ajoutée au Citroën Jumpy.
- Prévenir Julien
- Il voit « Réglée » et votre note dans son application
- Annuler
- Marquer réglée
- 2

## S12. Fiche véhicule, onglet Activité (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-12.png`. Intention : *Le nouvel onglet : compteur, kilomètres par jour, relevés, pleins et anomalies. Un relevé douteux se corrige en un clic. La barre latérale gagne « À surveiller ».*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Archive
- Archivés
- 2
- À surveiller
- Anomalies ouvertes
- 2
- Kilométrage à vérifier
- 1
- Sans saisie depuis 3 j
- 1
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Iveco Daily
- EZ-668-MN · Inès D.
- À jour
- Ford Transit
- EK-115-QP · Sara M.
- Pneus dans 20 j
- Toyota Proace
- GC-221-LV · Léo P.
- À jour
- Citroën Jumpy
- HB-730-TZ · Sans conducteur
- Vidange dans 590 km
- Modifier
- Changer de conducteur
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- En service
- Aperçu
- Documents
- Échéances
- Coûts
- Activité
- Affectations
- Compteur
- 86 420 km
- saisi hier à 18:12 par Karim B.
- Ce mois
- 1 912 km
- 17 relevés · 4 pleins
- Consommation
- 10,8 L/100
- moyenne flotte 8,9 L
- Kilométrage à vérifier : 68 402 km saisis ce matin par Karim B.
- C'est 18 018 km de moins que la veille. Chiffres inversés ? La valeur probable est 86 402 km.
- Corriger en 86 402 km
- Autre valeur
- Le compteur a été changé
- Kilomètres par jour · 14 derniers jours
- 6 déc.
- hier
- Relevés et signalements
- 19 déc. 07:40
- Kilométrage
- Karim B.
- 68 402 km
- À vérifier
- 18 déc. 18:12
- Kilométrage
- Karim B.
- 86 420 km
- +110 km
- 18 déc. 12:30
- Plein · 37,58 L
- Total Énergies Pantin
- 68,40 €
- Facture à vérifier
- 17 déc. 18:05
- Kilométrage
- Karim B.
- 86 310 km
- +92 km
- 16 déc. 08:02
- Anomalie · bruit au freinage
- 1 photo
- Réglée le 16 déc.
- 2

## S13. Fiche conducteur, onglet Activité (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-13.png`. Intention : *L'onglet « Activité » de la fiche validée : la régularité des saisies, puis tout ce que le conducteur a envoyé, avec son statut.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 3
- Permis CE
- 1
- À surveiller
- Amendes à désigner
- 2
- Permis sous 90 j
- 2
- Sinistres cette année
- 1
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis…
- SM
- Sara M.
- Ford Transit · B, C
- Visite médicale 18 j
- KB
- Karim B.
- Renault Master · B, C
- Amende à désigner
- ID
- Inès D.
- Peugeot Partner · Permis B
- À jour
- JP
- Julien P.
- Citroën Jumpy · Permis B
- À jour
- YK
- Yanis K.
- Renault Trafic · Permis B
- À jour
- LT
- Léa T.
- Renault Clio · Permis B
- Permis expire en mars
- NB
- Nora B.
- Peugeot 208 · Permis B
- À jour
- MA
- Marc A.
- Toyota Proace · Permis B
- En congé
- Modifier
- Envoyer un message
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Visite médicale du permis C dans 18 jours
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Véhicules
- Amendes et sinistres
- Activité
- Régularité
- 6 jours sur 7
- kilométrage saisi chaque soir
- Ce mois
- 22 relevés
- 1 840 km · 6 pleins
- Envois
- 4 factures
- 1 anomalie en cours
- Ce que Sara a envoyé
- Auj. 19:05
- Kilométrage
- Ford Transit
- 65 012 km
- +107 km
- Auj. 13:20
- Anomalie · voyant pression des pneus
- 2 photos
- Prise en charge
- Auj. 07:58
- Plein · 52,30 L
- Total Énergies Bobigny
- 94,92 €
- Facture à vérifier
- Hier 18:42
- Kilométrage
- Ford Transit
- 64 905 km
- +96 km
- Hier 12:10
- Facture · Total Énergies
- lue automatiquement
- 68,40 €
- Validée
- 16 déc. 12:40
- Facture · Restaurant Le Relais
- 16,50 €
- Refusée
- 16 déc. 08:05
- Anomalie · rétroviseur fissuré
- 1 photo
- Réglée
- 2

## S14. Réglages, Application conducteur (ordinateur)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-14.png`. Intention : *La section déjà présente dans les Réglages validés : le lien et le QR code d'installation, ce que les conducteurs peuvent faire, les règles du kilométrage, qui l'a installée.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Application conducteur
- Lien d'installation
- Le conducteur ouvre ce lien sur son téléphone, se connecte, puis ajoute Prime Fleet à son écran d'accueil. Aucune application à télécharger.
- Copier le lien
- Installée par 6 conducteurs sur 9
- Sara M., Karim B., Inès D. et 3 autres · envoyer le lien aux 3 autres par e-mail
- Envoyer
- Ce que les conducteurs peuvent faire
- Saisir le kilométrage
- Ajouter un plein
- Envoyer une facture
- Toujours vérifiée par un gestionnaire avant de compter dans les coûts
- Signaler une anomalie
- Kilométrage
- Rappeler au conducteur de saisir son kilométrage
- Par e-mail, après 3 jours sans saisie
- Relevé à vérifier au-delà de
- Un relevé inférieur au précédent est toujours à vérifier
- 1 500 km d'un coup ⌄
- 2

## S15. E-mail « ne doit pas rouler » (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase5-ordinateur-15.png`. Intention : *Envoyé aux gestionnaires dès qu'un conducteur répond « Non ». Même gabarit que les e-mails validés de la phase 3 ; le bouton ouvre l'anomalie.*

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- 12:48
- Le Renault Master ne doit pas rouler
- Karim B. a signalé une anomalie et indique ne pas pouvoir rouler…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 19 déc. 2026 à 12:48
- À : Hamdi
- Le Renault Master ne doit pas rouler
- Prime Fleet
- Le Renault Master ne doit pas rouler
- Karim B. vient de signaler une anomalie et a répondu « Non » à « Pouvez-vous rouler ? ».
- Véhicule
- Renault Master · GE-482-KL
- Signalée par
- Karim B. · 12:48
- Anomalie
- Mécanique · fumée blanche au démarrage
- Photos
- 2
- Voir l'anomalie
- Cet e-mail part tout de suite pour les véhicules qui ne peuvent pas rouler. Les autres anomalies arrivent dans l'application et dans le résumé.
- Transports Martin · Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.
- Régler les notifications

## Mobile (410×864)

## SM1. Installer l'application (iPhone) (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-01.png`. Intention : *À la première connexion dans Safari. Sur Android, un seul bouton « Installer ».*

### Textes dans l'ordre
- 13:40
- Bienvenue Sara
- Transports Martin
- Installez Prime Fleet
- Elle s'ouvrira comme une application, en plein écran, depuis votre écran d'accueil.
- 1
- Touchez
- en bas de l'écran
- 2
- Choisissez « Sur l'écran d'accueil »
- 3
- Touchez « Ajouter »
- Plus tard
- Vous pourrez l'installer depuis les Réglages.
- Prime Fleet

## SM2. L'icône sur l'écran d'accueil (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-02.png`. Intention : *Le lien web installable : l'icône « le compteur », comme une vraie application.*

### Textes dans l'ordre
- 13:40
- Prime Fleet
- Ajoutée à l'écran d'accueil
- Un appui ouvre Prime Fleet en plein écran, sans la barre de Safari. Sara reste connectée.

## SM3. Kilométrage à vérifier (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-03.png`. Intention : *Un chiffre plus petit que la dernière saisie est signalé avant l'envoi.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Annuler
- Kilométrage
- 56 012
- km
- 8 893 km de moins qu'hier
- Dernière saisie : 64 905 km. Vérifiez le compteur.
- Envoyer quand même
- Corriger
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- 0
- ⌫

## SM4. Saisie enregistrée (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-04.png`. Intention : *Une confirmation en haut, puis le chiffre à jour sur la carte du véhicule.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 65 012 km · saisi à l'instant
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- À faire
- Visite médicale du permis C
- Avant le 6 janvier
- Pneus hiver
- Mardi 22 déc. à 9 h · Norauto
- Kilométrage enregistré
- 65 012 km · +107 km depuis hier
- 1

## SM5. Hors ligne (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-05.png`. Intention : *Au dépôt ou en sous-sol : on saisit quand même, l'envoi se fait tout seul.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Pas de réseau
- Vos saisies restent sur le téléphone et partent dès le retour du réseau.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- En attente d'envoi
- Plein · 52,30 L · 94,92 €
- Enregistré à 07:58
- 1 en attente
- 1

## SM6. Facture, lecture en cours (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-06.png`. Intention : *Avant l'écran validé « Facture lue ». On peut aussi envoyer sans attendre.*

### Textes dans l'ordre
- 13:40
- Annuler
- Facture
- Photo prise à l'instant
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Lecture de la facture…
- De quelques secondes à une minute.
- Envoyer sans attendre
- Claire vérifiera la lecture. En attendant, vous pourrez vérifier vous-même.

## SM7. Facture illisible (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-07.png`. Intention : *Reprendre la photo, ou l'envoyer telle quelle au gestionnaire.*

### Textes dans l'ordre
- 13:40
- Annuler
- Facture
- Photo prise à l'instant
- TOTAL ÉNERGIES
- Relais Bobigny
- 19/12/2026 07:58
- GAZOLE 52,30 L
- 1,815 €/L
- TOTAL 94,92 €
- TVA 20 % 15,82 €
- CB **** 2207
- Facture illisible
- La photo est floue : le montant n'a pas pu être lu.
- Reprendre la photo
- Envoyer quand même
- Claire saisira la dépense à partir de la photo.

## SM8. Anomalie envoyée (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-08.png`. Intention : *Ici Karim a répondu « Non » : le conseil de ne pas rouler s'ajoute.*

### Textes dans l'ordre
- 13:40
- Claire est prévenue
- Votre signalement et ses 2 photos sont arrivés. Sa réponse s'affichera dans « Mon historique ».
- Vous ne pouvez pas rouler
- Laissez le véhicule à l'arrêt. Claire a aussi reçu un e-mail.
- Anomalie
- Mécanique · fumée blanche
- Véhicule
- Renault Master
- Compteur
- 86 420 km
- Revenir à l'accueil
- 1

## SM9. Mon historique (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-09.png`. Intention : *Tout ce qui a été envoyé, par jour, avec le statut donné par le gestionnaire.*

### Textes dans l'ordre
- 13:40
- Accueil
- Mon historique
- Ford Transit · EK-115-QP
- Tout
- Kilométrage
- Pleins
- Factures
- Anomalies
- Aujourd'hui
- 65 012 km
- 19:05 · +107 km
- Voyant pneus
- 13:20 · 2 photos
- Prise en charge
- Plein · 94,92 €
- 07:58 · facture lue
- À vérifier
- Hier
- 64 905 km
- 18:42 · +96 km
- Total Énergies · 68,40 €
- 12:10
- Validée
- Mercredi 16 décembre
- Le Relais · 16,50 €
- 12:40
- Refusée
- 1

## SM10. Suivi d'une anomalie (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-10.png`. Intention : *Envoyée, prise en charge, réglée, avec la réponse du gestionnaire.*

### Textes dans l'ordre
- 13:40
- Historique
- Voyant pneus
- Signalée aujourd'hui à 13:20
- Envoyée à Claire
- 13:20
- Prise en charge
- 13:42
- Claire
- Merci Sara. RDV mardi 9 h chez Norauto avec les pneus hiver, ils contrôleront la valve.
- Réglée
- après le passage au garage
- Peut rouler ?
- Oui
- Compteur
- 65 012 km
- 1

## SM11. Mes factures (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-11.png`. Intention : *L'icône jaune du dock : chaque facture et sa réponse.*

### Textes dans l'ordre
- 13:40
- Mes factures
- Décembre 2026
- ＋
- Total Énergies · 94,92 €
- Aujourd'hui · lue automatiquement
- À vérifier
- Total Énergies · 68,40 €
- 18 déc. · par Claire
- Validée
- Norauto · 214,90 €
- 17 déc. · par Claire
- Validée
- Le Relais · 16,50 €
- 16 déc. · par Claire
- Refusée
- Lavage Eurowash · 18 €
- 15 déc. · par Claire
- Validée
- Le bouton ＋ ouvre l'appareil photo validé « Photographier une facture ».
- 1

## SM12. Facture refusée (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-12.png`. Intention : *Le motif choisi par le gestionnaire, tel qu'il l'a choisi.*

### Textes dans l'ordre
- 13:40
- Mes factures
- 16,50 €
- Restaurant Le Relais · 16 déc.
- Refusée par Claire
- Pas une dépense de la flotte
- LE RELAIS
- Restaurant · Meaux
- 16/12/2026 12:31
- MENU DU JOUR
- CAFÉ
- TOTAL 16,50 €
- TVA 10 % 1,50 €
- Envoyée
- 16 déc. à 12:40
- Type
- Autre
- Elle ne compte dans aucun coût.
- 1

## SM13. Réglages du conducteur (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-13.png`. Intention : *L'icône grise du dock : son gestionnaire, ses e-mails, son mot de passe.*

### Textes dans l'ordre
- 13:40
- Réglages
- SM
- Sara Martin
- sara.martin@transports-martin.fr
- Mon gestionnaire
- Claire
- Transports Martin
- Appeler
- E-mails
- Rappel du kilométrage
- Après 3 jours sans saisie
- Réponses à mes signalements
- Mes échéances
- Permis, visite médicale
- Application
- Installée sur cet iPhone
- Mot de passe
- Se déconnecter
- 1

## SM14. Activité des conducteurs (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-14.png`. Intention : *« Activité des conducteurs » de l'accueil validé, en entier : à traiter d'abord.*

### Textes dans l'ordre
- 13:40
- Aujourd'hui
- Activité
- Samedi 19 décembre
- Tout
- À traiter · 4
- Kilométrage
- Anomalies
- À traiter
- Renault Master
- Fumée blanche · Karim B.
- Ne roule pas
- Citroën Jumpy
- Voyant pneus · Julien P.
- À voir vite
- 68 402 km · Master
- 18 018 km de moins
- À vérifier
- Aujourd'hui
- Inès D. · 41 288 km
- Peugeot Partner · 08:12
- Sara M. · plein 94,92 €
- Ford Transit · 07:58
- Yanis K.
- Pas de saisie depuis 3 jours
- Relancer
- 2

## SM15. Anomalie reçue (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-15.png`. Intention : *Les photos, la phrase du conducteur, et les trois gestes.*

### Textes dans l'ordre
- 13:40
- Activité
- Voyant pneus
- Citroën Jumpy · Julien P. · 12:10
- Voyant pression des pneus allumé depuis ce matin, le pneu arrière droit paraît dégonflé.
- Peut rouler ?
- À voir vite
- Compteur
- 29 640 km
- Plaque
- HB-730-TZ
- Prendre en charge
- Prendre RDV
- Marquer réglée
- 2

## SM16. Marquer réglée (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-16.png`. Intention : *Ce qui a été fait, le coût si on le connaît, et le conducteur prévenu.*

### Textes dans l'ordre
- 13:40
- Activité
- Voyant pneus
- Citroën Jumpy · Julien P.
- Annuler
- Anomalie réglée
- OK
- Date
- 19 déc. 2026
- Ce qui a été fait
- Valve changée, pressions refaites
- Coût TTC
- 24,90 €
- Fournisseur
- Speedy
- ＋
- Joindre la facture
- facultatif
- Prévenir Julien
- Marquer réglée

## SM17. Fiche véhicule, activité (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-17.png`. Intention : *Le relevé douteux en tête, les kilomètres par jour, puis les relevés.*

### Textes dans l'ordre
- 13:40
- Véhicules
- Renault Master
- GE-482-KL · Karim B. · 86 420 km
- Aperçu
- Coûts
- Activité
- 68 402 km à vérifier
- 18 018 km de moins que la veille. Probable : 86 402 km.
- Corriger
- Autre valeur
- Kilomètres par jour
- 6 déc.
- hier
- Relevés
- 86 420 km
- Hier 18:12 · Karim B.
- +110 km
- Plein · 68,40 €
- 18 déc. · 37,58 L
- À vérifier
- 2

## SM18. Réglages, Application conducteur (mobile)

Capture : `docs/maquettes/ecrans/phase5-mobile-18.png`. Intention : *Le lien et le QR code, les droits, les règles du kilométrage.*

### Textes dans l'ordre
- 13:40
- Réglages
- Application conducteur
- Lien d'installation
- À ouvrir sur le téléphone du conducteur.
- Partager le lien
- Les conducteurs peuvent
- Saisir le kilométrage
- Ajouter un plein
- Envoyer une facture
- Signaler une anomalie
- Kilométrage
- Rappel par e-mail
- Après 3 jours sans saisie
- À vérifier au-delà de
- 1 500 km
- Installée par 6 conducteurs sur 9.
- 2

# Phase 6 : sinistres et amendes (validée le 20/12/2026)

Source : onglet « Phase 6 » de `docs/maquettes/source/maquettes.html` (le contenu est dans `docs/maquettes/source/phase6.html`, chargé par la page ; ouvrir la page par un serveur web local, par exemple `php -S localhost:8000 -t docs/maquettes/source`). 15 écrans ordinateur, 12 écrans mobile. Priorité en cas de doute : capture > source html > ce guide. Les données sont des exemples ; les libellés fixes sont repris tels quels. Interdit d'utiliser des attributs `style` en ligne (CSP `style-src 'self'`) : classes CSS uniquement.

Les écrans validés auparavant ne changent pas : la maquette n° 6 « Sinistres et amendes » (ordinateur) et l'écran mobile « Amende » restent la référence pour ce qu'ils montrent et deviennent actifs. Prime Fleet ne désigne pas et ne paie pas à la place de l'entreprise : il n'existe pas d'accès automatique au site de l'ANTAI ; l'application prépare les informations et garde la trace. Une amende ne peut pas être retenue sur le salaire du conducteur.

## A1. Sinistres et amendes, état vide (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-01.png`. Intention : *La première fois : deux gestes, ajouter une amende ou déclarer un sinistre. Les compteurs de la colonne de gauche sont à zéro.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 0
- Désignées
- 0
- Payées
- 0
- Contestées
- 0
- Sinistres
- En cours
- 0
- Clos
- 0
- Cette année
- Amendes
- 0 · 0 €
- Sinistres
- 0 · 0 €
- Amendes à désigner
- ＋ Ajouter
- Aucune amende ni sinistre
- Photographiez ou glissez un avis de contravention : il est lu tout seul et le conducteur est retrouvé. Pour un accident, déclarez un sinistre.
- ＋ Ajouter une amende
- Déclarer un sinistre
- Le dossier choisi apparaîtra ici : l'avis ou le constat, le conducteur, les délais.
- 2

## A2. Ajouter, en feuille (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-02.png`. Intention : *« ＋ Ajouter » ouvre une feuille avec deux choix. Pour une amende, on glisse la photo ou le scan de l'avis ; il est lu par l'IA gratuite déjà utilisée pour les factures.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Ajouter
- Une amende
- Un sinistre
- Glissez l'avis de contravention
- Photo ou scan, recto. JPG, PNG ou PDF, 10 Mo au plus.
- Choisir un fichier
- Date, lieu, infraction, montant et plaque sont lus tout seuls. Vous vérifiez avant d'enregistrer.
- Saisir à la main
- Annuler
- 2

## A3. Avis lu, à vérifier (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-03.png`. Intention : *Après la lecture : l'avis à gauche, les champs remplis à droite. La plaque retrouve le véhicule, la date et l'heure retrouvent le conducteur.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Nouvelle amende
- Avis lu automatiquement
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Changer de fichier
- N° de l'avis
- 2026 1234 5678
- Date et heure
- 12 déc. 2026, 08:47
- Infraction
- Excès de vitesse inférieur à 20 km/h
- ⌄
- Lieu
- A86 · Nanterre, sens extérieur
- Montant
- 135 €
- Minoré
- 90 €
- Majoré
- 375 €
- Points
- 1
- Plaque
- F
- GE-482-KL
- Renault Master trouvé
- Date de l'avis
- 12 déc. 2026
- Désignation possible jusqu'au 26 janvier
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h.
- Annuler
- Enregistrer l'amende
- 2

## A4. Conducteur à choisir (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-04.png`. Intention : *Quand deux conducteurs ont eu le véhicule ce jour-là, ou aucun, Prime Fleet ne devine pas : il propose, le gestionnaire choisit.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 8812 0447
- Le 09/12/2026 à 14:20
- Rue de Paris · Meaux
- Stationnement gênant
- Véhicule FN-207-RA
- Amende forfaitaire 35 €
- Avis lu automatiquement
- Stationnement gênant
- F
- FN-207-RA
- Peugeot Partner · 9 déc. à 14:20
- Montant
- 35 €
- Minoré si payé vite
- 22 €
- Points
- 0
- Deux conducteurs ont utilisé ce véhicule ce jour-là
- Choisissez celui qui conduisait à 14:20. Prime Fleet propose celui dont le créneau contient l'heure de l'avis.
- IN
- Inès D.
- De 7 h à 12 h 30 · d'après l'affectation
- YK
- Yanis K.
- De 13 h à 18 h · saisie de kilométrage à 17:52
- Proposé
- Désigner Yanis K.
- Personne de la liste
- Sans conducteur trouvé, la liste montre tous les conducteurs actifs.
- 2

## A5. Désigner le conducteur (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-05.png`. Intention : *La désignation se fait sur le site officiel de l'ANTAI avec le numéro de l'avis. Prime Fleet prépare tout ce qu'il demande, à copier d'un clic. Une donnée manquante est en orange, avec « Compléter ».*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Désigner Karim B.
- Excès de vitesse · avis n° 2026 1234 5678
- 1. Vérifier
- 2. Désigner sur antai.gouv.fr
- 3. Confirmer ici
- N° de l'avis
- 2026 1234 5678
- Copier
- Date de l'infraction
- 12/12/2026 à 08:47
- Copier
- Nom et prénom
- BENALI Karim
- Copier
- Date et lieu de naissance
- 14/03/1988 · Bobigny (93)
- Copier
- Adresse
- 12 rue des Lilas, 93000 Bobigny
- Copier
- N° de permis
- 880393201447
- Copier
- Catégorie et délivrance
- B, C · 02/06/2008 · Préfecture 93
- Copier
- Ouvrir antai.gouv.fr
- Tout copier
- Ces données viennent de la fiche de Karim
- Elles ne sont visibles que par les gestionnaires, et Karim les voit dans ses réglages.
- J'ai désigné Karim B. sur antai.gouv.fr
- Le 15 décembre 2026
- Prévenir Karim
- Il voit l'amende dans son application et reçoit un e-mail
- Plus tard
- Confirmer la désignation
- 2

## A6. Amende désignée (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-06.png`. Intention : *Le dossier se range dans « Désignées », avec son historique. L'amende apparaît sur la fiche du conducteur.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes désignées
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Excès de vitesse · 68 €
- Ford Transit · Sara M.
- Désignée
- Téléphone au volant · 135 €
- Renault Master · Karim B.
- Désignée
- Voir la fiche de Karim
- AVIS DE CONTRAVENTION
- N° 2026 7710 3321
- Le 02/12/2026 à 18:05
- Bd Gallieni · Noisy
- Feu rouge franchi
- Véhicule HB-730-TZ
- Amende forfaitaire 135 €
- Désignée le 4 déc.
- Feu rouge franchi
- F
- HB-730-TZ
- Citroën Jumpy · 2 déc. à 18:05
- Montant
- 135 €
- Payé par
- Julien P.
- Points
- 4
- Avis reçu et lu
- · 3 déc.
- Julien P. désigné sur antai.gouv.fr
- · 4 déc. par Hamdi
- Julien prévenu
- · 4 déc., dans l'application et par e-mail
- Julien reçoit l'avis à son nom
- · le paiement et les points sont à sa charge
- Une amende désignée ne compte pas dans les coûts de l'entreprise.
- 2

## A7. Payer une amende (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-07.png`. Intention : *Pour une amende que l'entreprise garde à sa charge (stationnement, conducteur non identifiable). Le paiement se fait sur le site officiel ; ici on l'enregistre, et il rejoint les coûts du véhicule.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Enregistrer le paiement
- Stationnement gênant · Peugeot Partner
- Montant payé
- Minoré · 22 €
- Forfaitaire · 35 €
- Majoré · 75 €
- Autre
- Le montant minoré s'applique jusqu'au 24 décembre.
- Date du paiement
- Samedi 19 décembre 2026
- Moyen
- Carte bancaire de l'entreprise
- Justificatif (facultatif)
- Glissez la confirmation de paiement.
- Choisir
- Ajouter aux coûts du Peugeot Partner
- Catégorie « Amendes »
- À savoir
- En France, une amende ne peut pas être retenue sur le salaire du conducteur.
- Ouvrir amendes.gouv.fr
- Annuler
- Enregistrer
- 2

## A8. Contester une amende (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-08.png`. Intention : *Véhicule vendu, volé, plaque usurpée… La contestation se fait aussi sur le site officiel ; ici on la note et on suit la réponse. Le dossier passe dans « Contestées ».*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Contester l'amende
- Excès de vitesse · avis n° 2026 1234 5678
- Motif
- Plaque usurpée
- Véhicule vendu
- Véhicule volé
- Autre
- Explication
- Le Renault Master était au garage Norauto ce jour-là, facture de passage jointe.
- Envoyée le
- Samedi 19 décembre 2026
- Référence de la contestation
- CT-2026-449102
- Pièces envoyées (facultatif)
- Facture-norauto-12-12.pdf
- Ajouter
- Ouvrir antai.gouv.fr
- Annuler
- Enregistrer la contestation
- 2

## A9. Déclarer un sinistre (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-09.png`. Intention : *Le type, quand et où, le véhicule (le conducteur est retrouvé comme pour les amendes), le tiers, les photos et le constat amiable. Le délai de déclaration à l'assureur démarre.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Déclarer un sinistre
- Une amende
- Un sinistre
- Type
- Accrochage
- Collision
- Bris de glace
- Vol
- Vandalisme
- Autre
- Date et heure
- 3 nov. 2026, 10:40
- Lieu
- Parking Carrefour, Bobigny
- Véhicule
- Ford Transit · EK-115-QP
- Conducteur
- Sara M.
- D'après l'affectation du 3 novembre
- Un autre véhicule est impliqué
- Oui
- Non
- Des blessés
- Oui
- Non
- Responsabilité
- À déterminer
- Non responsable
- Partagée
- Responsable
- Photos (jusqu'à 10)
- Ajouter
- Constat amiable
- Glissez la photo ou le scan du constat, recto et verso.
- À déclarer à l'assureur sous 5 jours ouvrés (2 pour un vol).
- Annuler
- Déclarer
- 2

## A10. Sinistre en cours (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-10.png`. Intention : *Le dossier suit les étapes avec l'assureur : déclaration, expertise, réparation, indemnisation. Chaque étape a sa date et ses pièces ; le rendez-vous de réparation passe par la feuille validée de la phase 3.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Sinistres en cours
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Ajouter une étape
- Clore le sinistre
- Chez l'assureur
- Accrochage parking
- F
- EK-115-QP
- Ford Transit · Sara M. · 3 nov. à 10:40
- Responsabilité
- Non responsable
- Franchise
- 300 €
- Devis du garage
- 1 240 €
- Déclaré par Sara depuis son téléphone
- · 3 nov., 4 photos et le constat
- Déclaré à AXA Entreprises
- · 4 nov., dossier n° AX-2611-0042
- Expertise
- · 12 nov., expert M. Leroy
- Réparation chez Carrosserie Martin
- · du 21 au 23 décembre, RDV pris
- Indemnisation et clôture
- Assureur
- AXA Entreprises · contrat FL-88213 · 01 55 92 00 00
- Tiers
- Peugeot 208 · AB-512-QL · assuré MAAF
- 2

## A11. Clore le sinistre (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-11.png`. Intention : *Le coût final : réparations, franchise, ce que l'assureur rembourse. Ce qui reste à la charge de l'entreprise rejoint les coûts du véhicule.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Amendes
- À désigner
- 2
- Désignées
- 5
- Payées
- 9
- Contestées
- 1
- Sinistres
- En cours
- 1
- Clos
- 3
- Cette année
- Amendes
- 17 · 1 245 €
- Sinistres
- 4 · 2 180 €
- Amendes à désigner
- ＋ Ajouter
- Plaque, conducteur, n° d'avis…
- Excès de vitesse · 135 €
- Renault Master · 12 déc.
- À désigner
- Stationnement · 35 €
- Peugeot Partner · 9 déc.
- À désigner
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Chez l'assureur
- Feu rouge · 135 €
- Citroën Jumpy · Julien P.
- Désignée
- Stationnement · 35 €
- Renault Clio · Léa T.
- Payée
- Bris de glace
- Ford Transit · 21 oct.
- Clos · 430 €
- Contester
- Payer
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Avis lu automatiquement
- Excès de vitesse inférieur à 20 km/h
- F
- GE-482-KL
- Renault Master · 12 déc. à 08:47
- Montant
- 135 €
- Minoré si payé vite
- 90 €
- Points
- 1
- KB
- Karim B. conduisait ce véhicule
- Affecté au Renault Master le 12 décembre de 7 h à 17 h, d'après le planning et sa saisie de kilométrage.
- À désigner avant le 26 janvier
- L'entreprise doit désigner le conducteur dans les 45 jours, sinon une amende pour non-désignation s'ajoute.
- Désigner Karim B.
- Choisir un autre conducteur
- Karim reçoit une notification et l'amende apparaît sur sa fiche conducteur.
- Clore le sinistre
- Accrochage parking · Ford Transit
- Coût total des réparations
- 1 240,00 €
- Remboursé par l'assureur
- 940,00 €
- Franchise payée
- 300,00 €
- Date de clôture
- Mercredi 23 décembre 2026
- Réparations
- 1 240 €
- Assureur
- − 940 €
- Reste à charge
- 300 €
- Factures et courrier de l'assureur (facultatif)
- Glissez les documents : la facture est lue comme les autres.
- Choisir
- Ajouter 300 € aux coûts du Ford Transit
- Catégorie « Sinistres »
- Annuler
- Clore le sinistre
- 2

## A12. Fiche conducteur, onglet Amendes et sinistres (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-12.png`. Intention : *L'onglet déjà prévu dans la fiche validée : ses amendes, l'estimation des points retirés, ses sinistres, et les informations nécessaires pour le désigner (nouvelles, à remplir dans « Modifier »).*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Équipe
- Tous les conducteurs
- 9
- Actifs
- 8
- En congé
- 1
- Sans véhicule
- 1
- Permis
- Permis B
- 9
- Permis C
- 3
- Permis CE
- 1
- À surveiller
- Amendes à désigner
- 2
- Permis sous 90 j
- 2
- Sinistres cette année
- 1
- Tous les conducteurs
- ＋ Conducteur
- Nom, véhicule, permis…
- SM
- Sara M.
- Ford Transit · B, C
- Visite médicale 18 j
- KB
- Karim B.
- Renault Master · B, C
- Amende à désigner
- ID
- Inès D.
- Peugeot Partner · Permis B
- À jour
- JP
- Julien P.
- Citroën Jumpy · Permis B
- À jour
- YK
- Yanis K.
- Renault Trafic · Permis B
- À jour
- LT
- Léa T.
- Renault Clio · Permis B
- Permis expire en mars
- NB
- Nora B.
- Peugeot 208 · Permis B
- À jour
- MA
- Marc A.
- Toyota Proace · Permis B
- En congé
- Modifier
- Envoyer un message
- Affecter un véhicule
- SM
- Sara Martin
- 06 12 34 56 78
- sara.martin@transports-martin.fr
- Visite médicale du permis C dans 18 jours
- Active depuis 2022
- Application installée
- Aperçu
- Permis et qualifications
- Véhicules
- Amendes et sinistres
- Activité
- Amendes cette année
- 2 · 203 €
- désignées à son nom
- Points retirés
- 5
- estimation d'après les avis
- Sinistres
- 1
- non responsable
- Dossiers de Sara
- 3 nov.
- Accrochage parking Ford Transit
- 300 €
- Chez l'assureur
- 18 oct.
- Excès de vitesse Ford Transit · 1 point
- 68 €
- Désignée
- 2 sept.
- Téléphone au volant Ford Transit · 3 points
- 135 €
- Désignée
- Pour désigner Sara
- Date et lieu de naissance
- 22/07/1991 · Montreuil (93)
- Adresse
- 4 allée Verte, 93100 Montreuil
- N° de permis
- 910793204512 · délivré le 11/09/2010
- Le solde de points officiel se consulte sur le site de l'ANTAI ; Prime Fleet n'en donne qu'une estimation.
- 2

## A13. Réglages › Amendes et sinistres (ordinateur)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-13.png`. Intention : *Une nouvelle section dans les Réglages validés : les rappels de délais, l'assureur de la flotte (repris dans chaque sinistre) et la lecture automatique des avis.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:20
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Amendes et sinistres
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Amendes et sinistres
- Rappeler les amendes à désigner
- Aux gestionnaires, 30 jours puis 10 jours avant la fin du délai de 45 jours
- Rappeler les sinistres à déclarer
- Le lendemain s'il n'est pas encore déclaré à l'assureur
- Prévenir le conducteur désigné
- Dans son application et par e-mail
- Assureur de la flotte
- Assureur
- AXA Entreprises
- N° de contrat
- FL-88213
- Téléphone sinistres
- 01 55 92 00 00
- E-mail sinistres
- sinistres@axa-entreprises.fr
- Franchise habituelle
- 300 €
- Lecture des avis
- Lire les avis de contravention automatiquement
- Avec les mêmes IA gratuites que les factures (Réglages › Lecture des factures)
- 2

## A14. E-mail « amendes à désigner » (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-14.png`. Intention : *Même gabarit que les e-mails validés. Envoyé 30 jours puis 10 jours avant la fin du délai de 45 jours.*

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- 7:30
- 2 amendes à désigner avant le 26 janvier
- Bonjour Hamdi, 2 amendes attendent la désignation du conducteur…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 27 déc. 2026 à 7:30
- À : Hamdi
- 2 amendes à désigner avant le 26 janvier
- Prime Fleet
- 2 amendes à désigner
- Sans désignation dans les 45 jours, une amende pour non-désignation s'ajoute, à la charge de l'entreprise.
- Excès de vitesse · Renault Master
- Karim B. · avant le 26 janv.
- Stationnement · Peugeot Partner
- À choisir · avant le 23 janv.
- Désigner les conducteurs
- Prochain rappel 10 jours avant la fin du délai.
- Transports Martin · Vous recevez ce rappel parce que vous êtes gestionnaire dans Prime Fleet.
- Régler les rappels

## A15. E-mail au conducteur désigné (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase6-ordinateur-15.png`. Intention : *Envoyé si « Prévenir le conducteur » est coché. Sans lien vers les réglages, comme les e-mails conducteur validés.*

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- 9:12
- Une amende a été désignée à votre nom
- Bonjour Karim, l'entreprise vous a désigné comme conducteur…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 15 déc. 2026 à 9:12
- À : Karim B.
- Une amende a été désignée à votre nom
- Prime Fleet
- Une amende a été désignée à votre nom
- Transports Martin vous a désigné comme conducteur pour cette infraction. Vous allez recevoir l'avis à votre adresse.
- Infraction
- Excès de vitesse < 20 km/h
- Date
- 12 déc. 2026 à 08:47
- Lieu
- A86 · Nanterre
- Véhicule
- Renault Master · GE-482-KL
- Voir dans Prime Fleet
- Une question ? Répondez à Hamdi depuis l'application.
- Transports Martin · Vous recevez cet e-mail parce que vous êtes conducteur chez Transports Martin.

## Mobile (410×864)

## AM1. Amendes et sinistres (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-01.png`. Intention : *Depuis « Plus » : amendes et sinistres, par statut. Le ＋ ajoute une amende ou un sinistre.*

### Textes dans l'ordre
- 13:40
- Plus
- Amendes et sinistres
- Cette année : 17 amendes, 4 sinistres
- ＋
- Amendes
- Sinistres
- À désigner · 2
- Désignées
- Payées
- Contestées
- Excès de vitesse · 135 €
- Renault Master · Karim B.
- 26 janv.
- Stationnement · 35 €
- Peugeot Partner · à choisir
- 23 janv.
- La date est la fin du délai de 45 jours pour désigner.
- 2

## AM2. Avis photographié et lu (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-02.png`. Intention : *Le ＋ ouvre l'appareil photo (comme pour les factures) ; on vérifie, on enregistre.*

### Textes dans l'ordre
- 13:40
- Annuler
- Nouvelle amende
- Avis lu automatiquement
- AVIS DE CONTRAVENTION
- N° 2026 1234 5678
- Le 12/12/2026 à 08:47
- A86 · Nanterre, sens ext.
- Vitesse 87 km/h · limite 70
- Véhicule GE-482-KL
- Amende forfaitaire 135 €
- Infraction
- Excès de vitesse
- Date
- 12 déc. · 08:47
- Montant
- 135 € · minoré 90 €
- Points
- 1
- Véhicule
- Renault Master
- KB
- Karim B. conduisait
- Affecté de 7 h à 17 h
- Enregistrer

## AM3. Désigner, en feuille (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-03.png`. Intention : *Les données à copier pour le site officiel, puis « C'est fait ».*

### Textes dans l'ordre
- 13:40
- Amende
- Excès de vitesse
- Avis du 12 déc. · 135 €
- Annuler
- Désigner Karim B.
- N° de l'avis
- 2026 1234 5678
- Nom
- BENALI Karim
- Naissance
- 14/03/1988 · Bobigny
- Adresse
- 12 rue des Lilas, Bobigny
- N° de permis
- 880393201447
- Délivré le
- 02/06/2008
- Tout copier
- antai.gouv.fr
- Prévenir Karim
- C'est fait, je l'ai désigné

## AM4. Amende désignée (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-04.png`. Intention : *Le dossier et son historique.*

### Textes dans l'ordre
- 13:40
- Amendes et sinistres
- Feu rouge franchi
- Avis du 2 déc. · 135 €
- Julien P. désigné le 4 déc.
- Il reçoit l'avis à son nom. Il a été prévenu.
- Montant
- 135 €
- Points
- 4
- Coût entreprise
- 0 €
- Historique
- Avis reçu et lu
- 3 déc.
- Désigné sur antai.gouv.fr
- 4 déc. · Hamdi
- Julien prévenu
- 4 déc.
- 2

## AM5. Payer, en feuille (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-05.png`. Intention : *On enregistre le paiement fait sur le site officiel ; il rejoint les coûts.*

### Textes dans l'ordre
- 13:40
- Amende
- Stationnement
- Peugeot Partner · 35 €
- Annuler
- Paiement
- OK
- Minoré 22 €
- 35 €
- Majoré
- Date
- 19 déc. 2026
- ＋
- Joindre la confirmation
- facultatif
- Ajouter aux coûts
- Catégorie « Amendes »
- Une amende ne peut pas être retenue sur le salaire.
- Enregistrer

## AM6. Sinistre en cours (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-06.png`. Intention : *Les photos, le suivi avec l'assureur, et les deux gestes.*

### Textes dans l'ordre
- 13:40
- Sinistres
- Accrochage parking
- Ford Transit · Sara M. · 3 nov.
- Franchise
- 300 €
- Devis
- 1 240 €
- Statut
- Assureur
- Déclaré par Sara
- 3 nov. · 4 photos, constat
- Déclaré à AXA
- 4 nov. · AX-2611-0042
- Expertise
- 12 nov.
- Réparation
- 21 au 23 déc. · Carrosserie Martin
- Indemnisation et clôture
- Ajouter une étape
- Clore
- 2

## AM7. Sinistre à déclarer (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-07.png`. Intention : *Juste après la déclaration du conducteur : le délai, et l'assureur à un geste.*

### Textes dans l'ordre
- 13:40
- Sinistres
- Bris de glace
- Renault Clio · Léa T. · aujourd'hui 08:15
- À déclarer à l'assureur avant mercredi
- 5 jours ouvrés après le sinistre (2 pour un vol).
- Assureur de la flotte
- Assureur
- AXA Entreprises
- Contrat
- FL-88213
- Appeler
- Envoyer par e-mail
- C'est déclaré
- « Envoyer par e-mail » prépare un message avec les photos et le constat.
- 2

## AM8. Accueil conducteur avec « Sinistre » (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-08.png`. Intention : *Sous les quatre gestes validés, une ligne rouge pour déclarer un sinistre.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- Accident, vol, bris de glace
- Déclarer un sinistre
- À faire
- Visite médicale du permis C
- Avant le 6 janvier
- Pneus hiver
- Mardi 22 déc. à 9 h · Norauto
- 1

## AM9. Sinistre, étape 1 (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-09.png`. Intention : *La sécurité d'abord, puis le type de sinistre.*

### Textes dans l'ordre
- 13:40
- Accueil
- Déclarer un sinistre
- Ford Transit · EK-115-QP
- Tout le monde va bien ?
- En cas de blessé, appelez les secours avant tout. Mettez votre gilet et le triangle.
- 112
- 15
- 17
- Que s'est-il passé ?
- Accrochage ou collision
- Avec ou sans autre véhicule
- Bris de glace
- Pare-brise, vitre, rétroviseur
- Vol
- Du véhicule ou de son contenu
- Vandalisme ou autre

## AM10. Sinistre, étape 2 (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-10.png`. Intention : *Photos, lieu, autre véhicule, constat amiable et une phrase.*

### Textes dans l'ordre
- 13:40
- Retour
- Accrochage
- Aujourd'hui · 10:40
- Photos
- Lieu
- Parking Carrefour, Bobigny
- Autre véhicule
- Oui
- Blessés
- Non
- ＋
- Photographier le constat
- recto et verso
- En reculant, j'ai touché l'aile avant d'une 208 garée.
- Envoyer à Claire

## AM11. Sinistre envoyé (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-11.png`. Intention : *Le suivi se retrouve dans « Mon historique ».*

### Textes dans l'ordre
- 13:40
- Claire est prévenue
- Votre déclaration, 2 photos et le constat sont arrivés. Elle s'occupe de l'assureur.
- Gardez le constat original
- Remettez-le à Claire dès que possible.
- Sinistre
- Accrochage
- Véhicule
- Ford Transit
- Compteur
- 65 012 km
- Revenir à l'accueil
- 1

## AM12. Amende désignée, côté conducteur (mobile)

Capture : `docs/maquettes/ecrans/phase6-mobile-12.png`. Intention : *Ce que voit le conducteur désigné, depuis sa notification ou son historique.*

### Textes dans l'ordre
- 13:40
- Historique
- Amende à votre nom
- Désignée le 15 déc. par Transports Martin
- Vous allez recevoir l'avis
- À votre adresse, à votre nom. Le paiement et les points sont à votre charge.
- Infraction
- Excès de vitesse < 20 km/h
- Date
- 12 déc. · 08:47
- Lieu
- A86 · Nanterre
- Véhicule
- Renault Master
- Montant
- 135 € · minoré 90 €
- Une question ? Écrire à Hamdi
- 1

# Phase 7 : commercialisation et italien (validée le 20/12/2026)

Source : onglet « Phase 7 » de `docs/maquettes/source/maquettes.html` (le contenu est dans `docs/maquettes/source/phase7.html`, chargé par la page ; ouvrir la page par un serveur web local, par exemple `php -S localhost:8000 -t docs/maquettes/source`). 13 écrans ordinateur, 9 écrans mobile. Priorité en cas de doute : capture > source html > ce guide. Les données sont des exemples ; les libellés fixes sont repris tels quels. Interdit d'utiliser des attributs `style` en ligne (CSP `style-src 'self'`) : classes CSS uniquement.

Forfaits choisis par Hamdi : jusqu'à 5 véhicules 29 € HT par mois, jusqu'à 15 : 59 €, jusqu'à 30 : 99 €, au-delà sur devis ; toutes les fonctions dans chaque forfait ; annuel = 2 mois offerts ; montants dans la configuration, jamais dans le code. Paiement par Stripe (Checkout et espace client) : la page de paiement de Stripe n'est pas dessinée et n'est pas reproduite. Essai de 14 jours sans carte bancaire ; lecture seule à la fin de l'essai sans forfait, ou 7 jours après un paiement refusé ; données gardées 90 jours.

## C1. Inscription avec l'essai gratuit (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-01.png`. Intention : *L'écran validé de la phase 1, avec la promesse de l'essai et deux champs : le pays (règles et formats) et la langue. Aucune carte bancaire demandée.*

### Textes dans l'ordre
- Prime Fleet
- Sam. 19 déc. 13:20
- Créer mon espace
- Créez l'espace de votre entreprise
- 14 jours d'essai gratuit, toutes les fonctions, sans carte bancaire.
- Votre entreprise
- Nom de l'entreprise
- Transports Martin
- Pays
- France
- ⌄
- Langue
- Français
- ⌄
- Vous, premier gestionnaire
- Prénom
- Hamdi
- Nom
- Souissi
- Adresse e-mail professionnelle
- hamdi@transports-martin.fr
- Mot de passe
- ●●●●●●●●●●●●●
- Afficher
- 12 caractères minimum
- Au moins une lettre et un chiffre
- Commencer l'essai gratuit
- En continuant, vous acceptez les conditions générales et la politique de confidentialité.
- Déjà un espace ? Se connecter

## C2. Accueil pendant l'essai (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-02.png`. Intention : *Les jours restants dans la barre des menus, en bleu, et une notification à 7, 3 et 1 jour de la fin. Un clic ouvre Réglages › Abonnement.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Essai · 9 jours
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €12 véhicules
- Coût moyen 0,23 €/km
- Le plus cher Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- Essai gratuit
- Plus que 9 jours d'essai
- Choisissez votre forfait pour continuer sans coupure.
- Choisir un forfait
- il y a 4 min
- Karim B. a envoyé une facture
- Total Énergies · 68,40 €
- Lue automatiquement
- il y a 1 h
- Anomalie signalée
- Jumpy : voyant pression pneus, 2 photos
- ce matin
- Inès D. a saisi son km
- Partner · 41 288 km
- 2

## C3. Réglages › Abonnement, pendant l'essai (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-03.png`. Intention : *Trois forfaits selon la taille de la flotte, toutes les fonctions dans chacun. Le forfait qui correspond à la flotte est déjà choisi. En annuel, deux mois sont offerts.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Essai · 9 jours
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Abonnement
- Essai gratuit
- Jusqu'au mardi 29 décembre · 9 jours restants
- Essai
- Choisir un forfait
- Mensuel
- Annuel · 2 mois offerts
- Jusqu'à 5 véhicules
- 29 €
- HT par mois
- Jusqu'à 15 véhicules
- 59 €
- HT par mois
- Votre flotte : 12 véhicules
- Jusqu'à 30 véhicules
- 99 €
- HT par mois
- Plus de 30 véhicules
- Sur devis
- Nous contacter
- Toutes les fonctions dans chaque forfait : échéances, coûts, lecture des factures, application conducteur, sinistres et amendes. Prix hors taxes.
- Jusqu'à 15 véhicules · mensuel
- 59 € HT, soit 70,80 € TTC par mois. Sans engagement.
- Choisir ce forfait
- 2

## C4. Récapitulatif avant paiement (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-04.png`. Intention : *Le forfait, le prix HT et TTC, et les informations qui figureront sur les factures. Le paiement se fait ensuite sur la page sécurisée de Stripe : carte bancaire ou prélèvement SEPA.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Essai · 9 jours
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Abonnement
- Essai gratuit
- 9 jours restants
- Essai
- Jusqu'à 5 véhicules
- 29 €
- HT par mois
- Jusqu'à 15 véhicules
- 59 €
- HT par mois
- Votre flotte : 12 véhicules
- Jusqu'à 30 véhicules
- 99 €
- HT par mois
- Plus de 30 véhicules
- Sur devis
- Nous contacter
- Forfait jusqu'à 15 véhicules
- Mensuel · sans engagement
- Forfait mensuel
- 59,00 € HT
- TVA 20 %
- 11,80 €
- Total par mois
- 70,80 € TTC
- Pour les factures
- Raison sociale
- Transports Martin SAS
- SIRET
- 812 345 678 00021
- N° de TVA intracommunautaire
- FR 42 812345678
- E-mail pour les factures
- compta@transports-martin.fr
- Adresse de facturation
- 18 avenue Jean Jaurès, 93000 Bobigny
- Premier prélèvement le 29 décembre, à la fin de l'essai.
- Annuler
- Continuer vers le paiement
- 2

## C5. Retour après le paiement (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-05.png`. Intention : *Au retour de la page Stripe, une confirmation sobre. La barre des menus perd sa pastille d'essai. La facture arrive par e-mail.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €12 véhicules
- Coût moyen 0,23 €/km
- Le plus cher Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- Votre forfait est actif
- Jusqu'à 15 véhicules, 59 € HT par mois. Le premier prélèvement aura lieu le 29 décembre, à la fin de l'essai. La facture sera envoyée à compta@transports-martin.fr.
- Continuer
- 2

## C6. Réglages › Abonnement, forfait actif (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-06.png`. Intention : *Le forfait, l'occupation (12 véhicules sur 15), le prochain prélèvement, le moyen de paiement et les factures. Changer, passer en annuel ou résilier.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Abonnement
- Forfait jusqu'à 15 véhicules
- 59 € HT par mois · 12 véhicules sur 15
- Actif
- Prochain prélèvement
- Mardi 29 décembre · 70,80 € TTC
- Moyen de paiement
- Prélèvement SEPA · FR76 •••• 4521
- Modifier
- Factures
- 29 nov. 2026
- Facture PF-2026-0412
- 70,80 €
- PDF
- 29 oct. 2026
- Facture PF-2026-0378
- 70,80 €
- PDF
- 29 sept. 2026
- Facture PF-2026-0301
- 35,80 €
- PDF
- Changer de forfait
- Le changement compte au prorata, dès aujourd'hui
- Changer
- Passer en annuel
- 2 mois offerts : 590 € HT par an
- Passer en annuel
- Résilier l'abonnement
- Effet à la fin du mois payé
- Résilier
- « Modifier » et les factures s'ouvrent sur l'espace client sécurisé de Stripe.
- 2

## C7. 16e véhicule : forfait supérieur (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-07.png`. Intention : *Au-delà du forfait, l'ajout d'un véhicule propose le forfait suivant, au prorata. Rien n'est facturé sans cette confirmation.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Flotte
- Tous les véhicules
- 12
- En service
- 10
- En atelier
- 1
- Sans conducteur
- 1
- Catégories
- Utilitaires
- 8
- Voitures
- 3
- Poids lourds
- 1
- À surveiller
- Échéance dépassée
- 1
- Sous 30 jours
- 4
- Coût au km élevé
- 2
- Tous les véhicules
- ＋ Véhicule
- Plaque, modèle, conducteur…
- Renault Master
- GE-482-KL · Karim B.
- CT dépassé
- Peugeot Partner
- FT-219-RB · Inès D.
- Assurance dans 4 j
- Citroën Jumpy
- HB-730-TZ · Julien P.
- Vidange dans 590 km
- Ford Transit
- EK-115-QP · Sara M.
- Pneus dans 27 j
- Renault Trafic
- GN-904-AC · Yanis K.
- À jour
- Renault Clio
- FV-377-HD · Léa T.
- À jour
- Iveco Daily 35S
- EZ-668-MN · Sans conducteur
- Révision en mars
- Peugeot 208
- GB-512-SR · Nora B.
- À jour
- Modifier
- Changer de conducteur
- ＋ Dépense
- Renault Master L2H2
- F
- GE-482-KL
- Diesel · 2021 · 135 ch
- Contrôle technique dépassé de 2 jours
- En service
- Aperçu
- Échéances
- Documents
- Entretiens
- Coûts
- Sinistres
- Kilométrage
- 86 420 km
- +1 240 km ce mois · saisi par Karim hier
- Conducteur
- KB
- Karim B.
- Permis B et C valides
- Coût réel ce mois
- 1 180 €
- 0,41 €/km · moyenne flotte 0,23 €/km
- Échéances
- Contrôle technique
- 17 déc., dépassé
- Vidange
- à 90 000 km
- Assurance
- 31 mars 2027
- Révision constructeur
- juin 2027
- Dernières dépenses
- Embrayage · Garage Durand
- 520 €
- Plein · Total Énergies
- Facture lue
- 92,10 €
- Plein · Intermarché
- Facture lue
- 88,60 €
- Lavage
- 18 €
- Documents
- PDF
- Carte grise
- PDF
- Attestation d'assurance
- JPG
- Contrôle technique 2024
- JPG
- Constat 03/11
- ＋ Ajouter
- Passer au forfait 30 véhicules ?
- Le Renault Trafic serait votre 16e véhicule. Votre forfait actuel en compte 15.
- Nouveau forfait
- 99 € HT par mois
- Ce mois-ci, au prorata
- + 13,33 € HT
- Puis chaque mois
- 118,80 € TTC
- Ne pas ajouter
- Passer au forfait et ajouter
- 2

## C8. Paiement refusé (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-08.png`. Intention : *Pastille rouge dans la barre des menus et e-mail au gestionnaire. Sept jours pour régulariser ; Stripe réessaie entre-temps. Les conducteurs ne voient rien.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Paiement refusé
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Abonnement
- Le prélèvement du 29 décembre a été refusé
- Mettez à jour votre moyen de paiement avant le 5 janvier. Après, l'espace passe en lecture seule ; aucune donnée n'est perdue.
- Mettre à jour le paiement
- Réessayer le prélèvement
- Forfait jusqu'à 15 véhicules
- 59 € HT par mois
- Paiement en attente
- Moyen de paiement
- Prélèvement SEPA · FR76 •••• 4521 · refusé
- Modifier
- Factures
- 29 déc. 2026
- Facture PF-2026-0455
- Impayée
- PDF
- 29 nov. 2026
- Facture PF-2026-0412
- 70,80 €
- PDF
- 29 oct. 2026
- Facture PF-2026-0378
- 70,80 €
- PDF
- 29 sept. 2026
- Facture PF-2026-0301
- 35,80 €
- PDF
- 2

## C9. Essai terminé, lecture seule (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-09.png`. Intention : *Sans forfait à la fin de l'essai (ou 7 jours après un paiement refusé) : on peut tout consulter et exporter, mais plus rien ajouter. Les rappels sont suspendus. Les données sont gardées 90 jours.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Lecture seule
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service · 1 en atelier · 1 libre
- Ce mois · kilomètres
- 18 240 km
- +6 % par rapport à novembre
- Carburant
- 2 412 €
- Pleins saisis
- 41
- Conso. moyenne
- 8,9 L
- Coût réel · décembre
- Mois
- Année
- 4 236 €12 véhicules
- Coût moyen 0,23 €/km
- Le plus cher Master
- Renault Master
- GE-482-KL · 0,41 €/km
- 1 180 €
- Ford Transit
- EK-115-QP · 0,26 €/km
- 642 €
- Citroën Jumpy
- HB-730-TZ · 0,21 €/km
- 528 €
- Peugeot Partner
- FT-219-RB · 0,18 €/km
- 401 €
- 8 autres
- 0,17 €/km en moyenne
- 1 485 €
- Carburant
- Entretien
- Réparations
- Votre essai est terminé
- Vos 12 véhicules, vos conducteurs et vos documents sont gardés. Choisissez un forfait pour reprendre là où vous en étiez : rappels, saisies des conducteurs et lecture des factures repartent aussitôt.
- Consulter en lecture seule
- Choisir un forfait
- Sans forfait, les données sont supprimées le 29 mars 2027. Exporter mes données
- 2

## C10. Résilier (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-10.png`. Intention : *Sans piège : la date de fin, ce qui se passe après, l'export, et une raison facultative.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Abonnement
- Forfait jusqu'à 15 véhicules
- 59 € HT par mois · 12 véhicules sur 15
- Actif
- Prochain prélèvement
- Mardi 29 décembre · 70,80 € TTC
- Moyen de paiement
- Prélèvement SEPA · FR76 •••• 4521
- Modifier
- Factures
- 29 nov. 2026
- Facture PF-2026-0412
- 70,80 €
- PDF
- 29 oct. 2026
- Facture PF-2026-0378
- 70,80 €
- PDF
- 29 sept. 2026
- Facture PF-2026-0301
- 35,80 €
- PDF
- Changer de forfait
- Le changement compte au prorata, dès aujourd'hui
- Changer
- Passer en annuel
- 2 mois offerts : 590 € HT par an
- Passer en annuel
- Résilier l'abonnement
- Effet à la fin du mois payé
- Résilier
- « Modifier » et les factures s'ouvrent sur l'espace client sécurisé de Stripe.
- Résilier l'abonnement
- Votre forfait reste actif jusqu'au 28 janvier 2027, fin du mois payé. Ensuite l'espace passe en lecture seule, puis les données sont supprimées 90 jours plus tard.
- Pourquoi partez-vous ? (facultatif)
- Trop cher
- Pas assez utilisé
- Il manque une fonction
- Autre
- Exporter mes données
- Véhicules, conducteurs, échéances, coûts et documents (ZIP)
- Exporter
- Garder mon abonnement
- Résilier au 28 janvier
- 2

## C11. Réglages › Entreprise : pays, langue, facturation (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-11.png`. Intention : *La section « Entreprise » validée, complétée : le pays (France ou Italie) règle les délais des amendes et les formats ; la langue par défaut ; les informations des factures. En Italie : Partita IVA et Codice fiscale.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Rechercher
- TM
- Transports Martin
- Hamdi · gestionnaire
- Entreprise
- Utilisateurs
- Rappels et notifications
- Types d'échéances
- Catégories de dépenses
- Lecture des factures
- Application conducteur
- Abonnement
- Sécurité
- ‹
- Entreprise
- Nom affiché
- Transports Martin
- Pays
- Règles des amendes, formats des plaques et des dates
- France ⌄
- Langue par défaut
- Pour les nouveaux comptes et les e-mails
- Français ⌄
- Fuseau horaire
- Europe/Paris ⌄
- Facturation
- Raison sociale
- Transports Martin SAS
- SIRET
- 812 345 678 00021
- N° de TVA intracommunautaire
- FR 42 812345678
- Adresse
- 18 avenue Jean Jaurès, 93000 Bobigny
- E-mail pour les factures
- compta@transports-martin.fr
- Chaque utilisateur peut choisir sa propre langue dans son profil : Français ou Italiano.
- 2

## C12. L'application en italien : Multe e sinistri (ordinateur)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-12.png`. Intention : *Toute l'application, les e-mails et l'application conducteur existent en italien. Avec le pays « Italie », les règles changent aussi : communication du conducteur sous 60 jours, montant réduit de 30 % sous 5 jours, plaques italiennes.*

### Textes dans l'ordre
- Prime Fleet
- File
- Veicoli
- Autisti
- Scadenze
- Costi
- Aiuto
- Trasporti Rossi
- Sab 19 dic 13:12
- Multe
- Da comunicare
- 2
- Comunicate
- 5
- Pagate
- 9
- Contestate
- 1
- Sinistri
- In corso
- 1
- Chiusi
- 3
- Quest'anno
- Multe
- 17 · 1 245 €
- Sinistri
- 4 · 2 180 €
- Multe da comunicare
- ＋ Aggiungi
- Targa, autista, n° verbale…
- Eccesso di velocità · 173 €
- Fiat Ducato · 12 dic.
- Da comunicare
- Sosta vietata · 42 €
- Fiat Doblò · 9 dic.
- Da comunicare
- Urto in parcheggio
- Iveco Daily · Sara M. · 3 nov.
- Dall'assicurazione
- Semaforo rosso · 167 €
- Fiat Scudo · Luca P.
- Comunicata
- Sosta vietata · 42 €
- Fiat Panda · Giulia T.
- Pagata
- Rottura cristalli
- Iveco Daily · 21 ott.
- Chiuso · 430 €
- Ricorso
- Paga
- VERBALE DI ACCERTAMENTO
- N° 2026/4471-MI
- Il 12/12/2026 ore 08:47
- A1 · km 312, dir. Bologna
- Velocità 139 km/h · limite 130
- Veicolo GE 482 KL
- Sanzione 173 €
- Verbale letto automaticamente
- Eccesso di velocità entro 10 km/h
- I
- GE 482 KL
- Fiat Ducato · 12 dic. alle 08:47
- Importo
- 173 €
- Ridotto (entro 5 giorni)
- 121,10 €
- Punti
- 1
- MB
- Marco B. guidava questo veicolo
- Assegnato al Fiat Ducato il 12 dicembre dalle 7 alle 17, secondo il planning e il suo chilometraggio.
- Da comunicare entro il 10 febbraio
- L'azienda deve comunicare i dati del conducente entro 60 giorni dalla notifica, altrimenti si aggiunge una sanzione.
- Comunica Marco B.
- Scegli un altro autista
- Marco riceve una notifica e la multa compare nella sua scheda.
- 2

## C13. E-mail « fin de l'essai » (vu dans Mail)

Capture : `docs/maquettes/ecrans/phase7-ordinateur-13.png`. Intention : *Envoyé 7, 3 et 1 jour avant la fin. Même gabarit. Les factures et les reçus de paiement sont envoyés par Stripe, en français ou en italien.*

### Textes dans l'ordre
- Mail
- Fichier
- Édition
- Présentation
- Boîte aux lettres
- Message
- Fenêtre
- Aide
- Sam. 19 déc. 13:40
- Boîte de réception
- 4 messages
- Prime Fleet
- 7:30
- Plus que 3 jours d'essai
- Bonjour Hamdi, votre essai de Prime Fleet se termine samedi…
- Prime Fleet
- 14 déc.
- Contrôle technique du Renault Master dans 3 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 8 déc.
- Assurance du Peugeot Partner dans 15 jours
- Bonjour Hamdi, le contrat AXA Pro du Peugeot Partner arrive…
- Prime Fleet
- 2 déc.
- Contrôle technique du Renault Master dans 15 jours
- Bonjour Hamdi, le contrôle technique du Renault Master est à faire…
- Prime Fleet
- 26 déc. 2026 à 7:30
- À : Hamdi
- Plus que 3 jours d'essai
- Prime Fleet
- Votre essai se termine dans 3 jours
- Choisissez un forfait avant le 29 décembre pour que les rappels et les saisies de vos conducteurs continuent sans coupure.
- Votre flotte
- 12 véhicules · 9 conducteurs
- Forfait conseillé
- Jusqu'à 15 véhicules · 59 € HT/mois
- Ce mois-ci
- 3 échéances rappelées · 27 factures lues
- Choisir mon forfait
- Sans forfait, l'espace passe en lecture seule. Vos données sont gardées 90 jours.
- Transports Martin · Vous recevez cet e-mail parce que vous êtes gestionnaire dans Prime Fleet.

## Mobile (410×864)

## CM1. Accueil pendant l'essai (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-01.png`. Intention : *Un bandeau bleu discret au-dessus de la phrase du jour.*

### Textes dans l'ordre
- 13:40
- Aujourd'hui
- Samedi 19 décembre · Transports Martin
- H
- Essai · 9 jours restants
- Choisissez votre forfait
- Choisir
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Factures à vérifier
- 3
- Urgent
- Contrôle technique
- Renault Master · dépassé de 2 j
- Prendre RDV
- Assurance
- Peugeot Partner · dans 4 jours
- Renouveler
- Ce mois
- 4 236 €0,23 €/km · 12 véhicules
- Carburant
- Assurance
- Entretien
- Réparations
- Activité des conducteurs
- Karim B. a envoyé une facture
- Total Énergies · 68,40 € · lue automatiquement
- Anomalie signalée
- Jumpy · voyant pression pneus
- 2

## CM2. Choisir un forfait (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-02.png`. Intention : *Réglages › Abonnement sur le téléphone.*

### Textes dans l'ordre
- 13:40
- Réglages
- Abonnement
- Essai gratuit
- Jusqu'au 29 déc.
- Mensuel
- Annuel · 2 mois offerts
- Jusqu'à 5 véhicules
- 29 € HT
- Jusqu'à 15 véhicules
- Votre flotte : 12 véhicules
- 59 € HT
- Jusqu'à 30 véhicules
- 99 € HT
- Plus de 30
- Sur devis
- Toutes les fonctions dans chaque forfait. Prix par mois.
- Choisir · 70,80 € TTC/mois
- 2

## CM3. Récapitulatif (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-03.png`. Intention : *Puis la page de paiement Stripe, et le retour dans l'application.*

### Textes dans l'ordre
- 13:40
- Abonnement
- Récapitulatif
- Jusqu'à 15 véhicules · mensuel
- Forfait
- 59,00 € HT
- TVA 20 %
- 11,80 €
- Total par mois
- 70,80 € TTC
- Pour les factures
- Raison sociale
- Transports Martin SAS
- SIRET
- 812 345 678 00021
- E-mail
- compta@transports-…
- Continuer vers le paiement
- Carte bancaire ou prélèvement SEPA, sur la page sécurisée de Stripe. Premier prélèvement le 29 décembre.

## CM4. Forfait actif (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-04.png`. Intention : *Le forfait, les factures, et les trois gestes.*

### Textes dans l'ordre
- 13:40
- Réglages
- Abonnement
- Forfait
- Jusqu'à 15 véhicules
- Véhicules
- 12 sur 15
- Prochain prélèvement
- 29 déc. · 70,80 €
- Paiement
- SEPA •••• 4521
- Factures
- Facture PF-2026-0412
- 29 nov. · 70,80 €
- Facture PF-2026-0378
- 29 oct. · 70,80 €
- Changer de forfait
- Modifier le moyen de paiement
- Résilier
- 2

## CM5. Paiement refusé (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-05.png`. Intention : *Le bandeau devient rouge pour les gestionnaires seulement.*

### Textes dans l'ordre
- 13:40
- Aujourd'hui
- Samedi 19 décembre · Transports Martin
- H
- Paiement refusé
- À régulariser avant le 5 janv.
- Régler
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Factures à vérifier
- 3
- Urgent
- Contrôle technique
- Renault Master · dépassé de 2 j
- Prendre RDV
- Assurance
- Peugeot Partner · dans 4 jours
- Renouveler
- Ce mois
- 4 236 €0,23 €/km · 12 véhicules
- Carburant
- Assurance
- Entretien
- Réparations
- Activité des conducteurs
- Karim B. a envoyé une facture
- Total Énergies · 68,40 € · lue automatiquement
- Anomalie signalée
- Jumpy · voyant pression pneus
- 2

## CM6. Lecture seule, gestionnaire (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-06.png`. Intention : *À l'ouverture, tant qu'aucun forfait n'est choisi.*

### Textes dans l'ordre
- 13:40
- Votre essai est terminé
- Vos véhicules, conducteurs et documents sont gardés. Choisissez un forfait pour tout reprendre.
- Choisir un forfait
- Consulter en lecture seule
- Sans forfait, les données sont supprimées le 29 mars 2027.

## CM7. Espace en pause, conducteur (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-07.png`. Intention : *Sans parler d'argent : le conducteur voit ses informations, mais ne peut plus saisir.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Saisies en pause
- L'espace de Transports Martin est en pause. Claire, votre gestionnaire, est prévenue.
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- 1

## CM8. Accueil conducteur en italien (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-08.png`. Intention : *La même application, en italien, pour une entreprise en Italie.*

### Textes dans l'ordre
- 13:40
- Ciao Sara
- Sabato 19 dicembre
- Fiat Ducato
- I
- EK 115 QP
- 64 905 km · inseriti ieri alle 18:42
- Chilometri
- Stasera
- Rifornimento
- Litri e importo
- Fattura
- Foto o PDF
- Anomalia
- Con foto
- Incidente, furto, cristalli
- Denuncia un sinistro
- Da fare
- Visita medica patente C
- Entro il 6 gennaio
- Gomme invernali
- Martedì 22 dic. alle 9 · Euromaster
- 1

## CM9. Choisir sa langue (mobile)

Capture : `docs/maquettes/ecrans/phase7-mobile-09.png`. Intention : *Dans les réglages de chaque utilisateur, gestionnaire ou conducteur.*

### Textes dans l'ordre
- 13:40
- Réglages
- Langue
- Français
- Italiano
- La langue de votre compte : écrans, e-mails et notifications. Elle ne change pas celle des autres.
- 2

# Accueil v2 : widgets, fenêtres de détail et animations (validée le 20/12/2026)

Source : onglets « Accueil v2 » et « Fenêtres de détail des widgets » de `docs/maquettes/source/maquettes.html` (contenu dans `docs/maquettes/source/accueilv2.html` et `accueilv2b.html`, chargés par la page ; ouvrir par un serveur web local, par exemple `php -S localhost:8000 -t docs/maquettes/source`). Ces deux onglets sont jouables : survol du dock, clic sur une icône, boutons de fenêtre, clic sur un widget. Les animations et leurs durées sont dans `docs/ANIMATIONS.md`. Priorité en cas de doute : capture > source html > ce guide. Les données sont des exemples ; les libellés fixes sont repris tels quels. Interdit d'utiliser des attributs `style` en ligne (CSP `style-src 'self'`) : classes CSS uniquement (les positions calculées en JS passent par des propriétés CSS posées avec `element.style.setProperty`, autorisé par la CSP).

Ces écrans **remplacent** l'accueil gestionnaire (ordinateur et mobile) et l'accueil conducteur ordinateur validés en phase 0 à 7 (D1, P4, C2, M1…) : la fenêtre « Aujourd'hui » et le haut de l'accueil mobile restent identiques ; les widgets épars, la fenêtre « Coût réel » et la colonne de notifications sont remplacés par la grille de widgets.

## H1. Gestionnaire · Accueil, flotte en activité (ordinateur)

Capture : `docs/maquettes/ecrans/accueil2-ordinateur-01.png`. Intention : *La fenêtre « Aujourd'hui » validée à gauche, et à droite une grille de widgets façon Centre de notifications : 4 colonnes de 170 px, alignées en haut et en bas sur la fenêtre. Survolez le dock, cliquez une icône, un widget ou les boutons rouge et jaune de la fenêtre pour voir les animations.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- 2
- 3

## H2. Gestionnaire · Accueil au début, pendant l'essai (ordinateur)

Capture : `docs/maquettes/ecrans/accueil2-ordinateur-02.png`. Intention : *La même grille, au complet dès le premier jour : chaque widget sans donnée affiche une phrase et, si utile, le geste qui le remplit. La fenêtre propose les dates manquantes (véhicules et permis sans échéance) au lieu d'un grand vide. Aucun chiffre inventé.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Essai · 14 jours
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- Aucune échéance à traiter cette semaine
- 1 véhicule et 1 conducteur suivis. Il reste 3 dates à compléter.
- En retard
- 0
- Sous 30 jours
- 0
- Véhicules en atelier
- 0
- Factures à vérifier
- 0
- À compléter
- Contrôle technique · Renault Master
- GE-482-KL · aucune date enregistrée
- Ajouter
- Assurance · Renault Master
- GE-482-KL · aucune date enregistrée
- Ajouter
- Permis · Karim B.
- Date de fin de validité non renseignée
- Ajouter
- Les rappels partent tout seuls
- Dès qu'une date est enregistrée, Prime Fleet prévient par e-mail 30, 15 et 3 jours avant.
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les échéances
- Flotte
- 1
- véhicule
- 1 en service
- Conducteurs
- 1actif
- KB
- Ajouter
- Coût réel · décembre
- Aucune dépense ce mois-ci
- Photographiez une facture : elle est lue automatiquement et le coût au km se calcule tout seul.
- Ajouter une facture
- Rendez-vous pris
- Aucun rendez-vous pris
- Les rendez-vous enregistrés sur une échéance (garage, contrôle technique) apparaissent ici.
- Kilomètres · déc.
- Pas encore de relevé
- Les conducteurs saisissent leur compteur depuis leur téléphone.
- Factures à vérifier
- Rien à vérifier
- Activité des conducteurs
- Les saisies de vos conducteurs arriveront ici
- Kilométrage, pleins, factures et anomalies, envoyés depuis l'application conducteur installée sur leur téléphone.
- Inviter les conducteurs
- Anomalies
- Aucune anomalie ouverte
- Amendes et sinistres
- Rien à désigner
- Kilométrage non saisi
- Tout le monde est à jour
- Abonnement
- 14jours d'essai
- Toutes les fonctions, sans carte bancaire, jusqu'au 3 janvier.
- Choisir un forfait

## H3. Conducteur · Accueil (ordinateur)

Capture : `docs/maquettes/ecrans/accueil2-ordinateur-03.png`. Intention : *La fenêtre validée du conducteur, avec la même grille de widgets à droite : ce qu'il a à faire, son véhicule, ses kilomètres, son dernier plein, ses factures, le dernier message du gestionnaire, ses anomalies et ses amendes. Seulement ses propres données.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Saisir le kilométrage
- Ce soir, comme chaque jour
- Réglé récemment
- Rétroviseur fissuré signalé
- Réglé par Claire le 16 déc.
- Mon véhicule
- Ford Transit
- EK-115-QP · 64 905 km
- Vidange
- dans 1 240 km
- Contrôle tech.
- 28 avril
- Mes kilomètres · déc.
- 1 840
- Dernier relevé hier à 18:42
- S49
- S50
- S51
- S52
- Dernier plein
- 52litres
- 94,10 € · Total Énergies
- Jeudi 17 déc.
- 6 pleins ce mois-ci
- Mes factures
- 4ce mois
- Norauto · 312 €
- Acceptée · lundi
- Total · 68,40 €
- À vérifier · hier
- Message de Claire, gestionnaire
- RDV pneus confirmé
- Mardi 9 h chez Norauto, laissez les clés à l'accueil.
- il y a 20 min
- Mes anomalies
- Aucune en cours
- La dernière a été réglée le 16 déc.
- Mes amendes
- Aucune amende
- Vous seriez prévenu ici et par e-mail.
- 1

## HM1. Haut de page (mobile)

Capture : `docs/maquettes/ecrans/accueil2-mobile-01.png`. Intention : *À l'ouverture : la phrase, l'urgent, puis les premiers widgets.*

### Textes dans l'ordre
- 13:40
- Aujourd'hui
- Samedi 19 décembre · Transports Martin
- H
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis.
- Urgent
- Contrôle technique
- Renault Master · dépassé de 2 j
- Prendre RDV
- Assurance
- Peugeot Partner · dans 4 jours
- Renouveler
- Ce mois
- Flotte
- 12
- véhicules
- 10
- 1 atelier
- 1 libre
- Coût · déc.
- 4 236 €
- 0,23 €/km · −4 %
- j
- a
- s
- o
- n
- d
- 2

## HM2. En faisant défiler (mobile)

Capture : `docs/maquettes/ecrans/accueil2-mobile-02.png`. Intention : *Rendez-vous, activité, anomalies, amendes, factures, kilomètres, relances, abonnement.*

### Textes dans l'ordre
- 13:40
- Rendez-vous pris
- SAM.
- 19
- 3 à venir
- Pneus · Ford Transit
- Mar. 22 déc. 9:00 · Norauto
- Contrôle technique · Master
- Lun. 28 déc. 14:00 · Dekra
- Visite médicale · Sara M.
- Mer. 6 janv. 10:30
- Activité des conducteurs
- Tout voir
- Karim B. · facture
- 4 min
- Total Énergies · 68,40 € Lue
- Anomalie · Jumpy
- 1 h
- Voyant pression des pneus · 2 photos
- Inès D. · kilométrage
- 8:12
- Partner · 41 288 km
- Julien P. · plein
- hier
- Jumpy · 52 L · 94,10 €
- Sara M. · kilométrage
- hier
- Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée
- Master · freins
- Prise en charge
- Amendes
- 2à désigner
- Avant le 26 janv.
- 1 sinistre chez l'assureur
- À vérifier
- 3factures
- Lues automatiquement
- Vérifier
- Km · déc.
- 18 240
- +6 %
- Km non saisi
- 2conducteurs
- Depuis 3 jours ou plus
- Relancer
- Abonnement
- 15 véhicules
- 59 € HT / mois
- 12 sur 15
- 2

## HM3. Conducteur · accueil (mobile)

Capture : `docs/maquettes/ecrans/accueil2-mobile-03.png`. Intention : *Sous les quatre gestes validés, « Ce mois » : ses kilomètres, son dernier plein, son véhicule, ses factures, ses amendes.*

### Textes dans l'ordre
- 13:40
- Bonjour Sara
- Samedi 19 décembre
- Ford Transit
- F
- EK-115-QP
- 64 905 km · saisi hier à 18:42
- Kilométrage
- Ce soir
- Plein
- Litres et montant
- Facture
- Photo ou PDF
- Anomalie
- Avec photos
- Ce mois
- Mes km · déc.
- 1 840
- Hier à 18:42
- Dernier plein
- 52L
- 94,10 € · jeudi
- 6 pleins ce mois
- Mon véhicule
- Ford Transit · EK-115-QP
- Vidange
- dans 1 240 km
- Contrôle technique
- 28 avril
- Assurance
- 31 mars
- Mes factures
- 4ce mois
- Total · 68,40 €
- À vérifier
- Mes amendes
- Aucune
- 1

## W1. Détail · Flotte (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-01.png`. Intention : *Les 12 véhicules classés par état (en service, en atelier, libre), avec la plaque, le conducteur, le compteur et l'échéance la plus proche. Le véhicule libre propose « Affecter ».*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Flotte · 12 véhicules
- En service
- 10
- En atelier
- 1
- Libre
- 1
- Kilométrage moyen
- 48 600 km
- En service · 10
- Renault Master
- F
- GE-482-KL
- Karim B.
- 85 412 km
- CT dépassé de 2 j
- Ford Transit
- F
- EK-115-QP
- Sara M.
- 64 905 km
- Pneus mar. 22 déc.
- Citroën Jumpy
- F
- HB-730-TZ
- Julien P.
- 29 410 km
- Vidange dans 590 km
- Peugeot Partner
- F
- FT-219-RB
- Inès D.
- 41 288 km
- Assurance dans 4 j
- Renault Clio
- F
- CS-371-HW
- Léa T.
- 22 140 km
- À jour
- + 5 autres véhicules en service
- En atelier · 1
- Renault Trafic
- F
- DK-904-LM
- Garage Martin · depuis le 16 déc.
- 97 020 km
- Freins
- Libre · 1
- Peugeot 208
- F
- FN-118-PA
- Sans conducteur
- 12 304 km
- Affecter
- Classés par état, puis par échéance la plus proche
- ＋ Véhicule
- Ouvrir Véhicules
- 2
- 3

## W2. Détail · Conducteurs (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-02.png`. Intention : *Les conducteurs actifs avec leur véhicule, leurs permis, leur dernier relevé et ce qui est à surveiller ; puis ceux en congé et sans véhicule.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Conducteurs · 11
- Nom
- Véhicule
- Permis
- Dernier relevé
- À surveiller
- Actifs · 9
- KB
- Karim B.
- Renault Master
- C, CE
- Ce matin 7:58
- —
- SM
- Sara M.
- Ford Transit
- B, C
- Hier 18:42
- Visite médicale avant le 6 janv.
- ID
- Inès D.
- Peugeot Partner
- B
- Ce matin 8:12
- —
- JP
- Julien P.
- Citroën Jumpy
- B
- Hier 18:20
- —
- LT
- Léa T.
- Renault Clio
- B
- Lundi 18:05
- Pas de relevé depuis 5 jours
- + 4 autres conducteurs actifs
- En congé · 1
- NB
- Nadia B.
- Jusqu'au 4 janvier · Renault Trafic en atelier
- Sans véhicule · 1
- TR
- Thomas R.
- Permis B · actif depuis le 2 déc.
- Affecter la Peugeot 208
- Dernier relevé de kilométrage envoyé depuis l'application conducteur
- ＋ Conducteur
- Ouvrir Conducteurs
- 2
- 3

## W3. Détail · Coût réel du mois (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-03.png`. Intention : *Le détail du coût réel : six derniers mois, répartition par catégorie, et chaque véhicule avec ses kilomètres, son coût et son coût au km. Mois ou année.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Coût réel · décembre
- Mois
- Année
- Total du mois
- 4 236 €
- Coût moyen
- 0,23 €/km
- Par rapport à novembre
- −4 %
- Factures lues ce mois
- 27
- Six derniers mois
- 3 920 €
- juil
- 4 410 €
- août
- 3 870 €
- sept
- 4 520 €
- oct
- 4 410 €
- nov
- 4 236 €
- déc
- Par catégorie
- Carburant
- 2 412 €
- 57 %
- Assurance
- 508 €
- 12 %
- Entretien
- 551 €
- 13 %
- Réparations
- 765 €
- 18 %
- Par véhicule
- km · coût · €/km
- Renault Master
- GE-482-KL
- 2 880 km
- 1 180 €
- 0,41
- Ford Transit
- EK-115-QP
- 2 470 km
- 642 €
- 0,26
- Citroën Jumpy
- HB-730-TZ
- 2 510 km
- 528 €
- 0,21
- Peugeot Partner
- FT-219-RB
- 2 230 km
- 401 €
- 0,18
- 8 autres
- 8 150 km
- 1 485 €
- 0,18
- Montants TTC des factures validées et des dépenses saisies
- Exporter
- Ouvrir Coûts
- 2
- 3

## W4. Détail · Rendez-vous pris (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-04.png`. Intention : *Les rendez-vous pris, avec lieu et heure, et les deux gestes : modifier, marquer fait.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Rendez-vous pris · 3
- MAR.
- 22
- Pneus hiver · Ford Transit
- À 9:00 · Norauto Bobigny · Sara M. prévenue
- Dans 3 jours
- Modifier
- Marquer fait
- LUN.
- 28
- Contrôle technique · Renault Master
- À 14:00 · Dekra Pantin · en retard depuis le 17 déc.
- Dans 9 jours
- Modifier
- Marquer fait
- MER.
- 6
- Visite médicale · Sara M.
- À 10:30 · Centre agréé Bobigny · permis C
- Dans 18 jours
- Modifier
- Marquer fait
- Le conducteur concerné est prévenu par e-mail et dans son application, et reçoit un rappel la veille du rendez-vous.
- Rendez-vous enregistrés sur les échéances
- Ouvrir Échéances
- 2
- 3

## W5. Détail · Kilomètres du mois (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-05.png`. Intention : *Kilomètres par semaine et par véhicule, consommation, et les relevés à vérifier.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Kilomètres · décembre
- Parcourus
- 18 240 km
- Par rapport à novembre
- +6 %
- Consommation moyenne
- 8,9 L/100
- Par semaine
- 3 900
- S49
- 4 620
- S50
- 5 010
- S51
- 4 710
- S52
- 1 relevé à vérifier · Renault Clio : 22 140 km, soit 1 620 km en un jour.
- Par véhicule
- km · L/100 km
- Renault Master
- Karim B.
- 2 880 km
- 11,2 L
- Citroën Jumpy
- Julien P.
- 2 510 km
- 8,1 L
- Ford Transit
- Sara M.
- 2 470 km
- 9,4 L
- Peugeot Partner
- Inès D.
- 2 230 km
- 6,9 L
- 8 autres
- 8 150 km
- 8,6 L
- D'après les relevés et les pleins saisis par les conducteurs
- Ouvrir Véhicules
- 2
- 3

## W6. Détail · Factures à vérifier (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-06.png`. Intention : *Les factures lues automatiquement, avec la catégorie, le véhicule et le montant lus. Valider ou corriger sans quitter l'accueil.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Factures à vérifier · 3
- Total Énergies
- Carburant · Renault Master · 19 déc.
- Karim B. · il y a 4 min Lue automatiquement
- 68,40 €
- Corriger
- Valider
- Norauto Bobigny
- Entretien · Ford Transit · 14 déc.
- Sara M. · lundi Lue automatiquement
- 312,00 €
- Corriger
- Valider
- AXA Pro
- Assurance · flotte · décembre
- Envoyée par Claire · vendredi Lue automatiquement
- 508,00 €
- Corriger
- Valider
- Une facture validée compte tout de suite dans le coût réel du véhicule. La photo reste jointe comme pièce justificative.
- Lues par une IA gratuite, à vérifier avant de compter
- Tout valider
- Ouvrir Factures
- 2
- 3

## W7. Détail · Activité des conducteurs (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-07.png`. Intention : *Toutes les saisies des conducteurs, aujourd'hui puis hier, avec un filtre par type.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Activité des conducteurs
- Tout
- Kilométrage
- Pleins
- Factures
- Anomalies
- Aujourd'hui
- Karim B. a envoyé une facture
- Total Énergies · 68,40 € · Renault Master
- 13:58
- Julien P. a signalé une anomalie
- Citroën Jumpy · voyant pression des pneus · 2 photos · « À voir vite »
- 12:02
- Inès D. a saisi son kilométrage
- Peugeot Partner · 41 288 km
- 8:12
- Karim B. a saisi son kilométrage
- Renault Master · 85 412 km
- 7:58
- Hier
- Julien P. a ajouté un plein
- Citroën Jumpy · 52 L · 94,10 €
- 18:20
- Sara M. a saisi son kilométrage
- Ford Transit · 64 905 km
- 18:42
- Anomalie réglée
- Renault Master · rétroviseur · 85 € ajoutés aux réparations
- 11:05
- Saisies envoyées depuis l'application conducteur
- Ouvrir l'activité
- 2
- 3

## W8. Détail · Anomalies (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-08.png`. Intention : *Les anomalies ouvertes avec photos, gravité indiquée par le conducteur et statut ; les gestes Prendre en charge et Marquer réglée.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Anomalies ouvertes · 2
- Citroën Jumpy · voyant pression des pneus
- Julien P. · aujourd'hui 12:02 · « À voir vite »
- Envoyée
- Prendre en charge
- Renault Trafic · bruit au freinage
- Nadia B. · 16 déc. · « Ne doit pas rouler » · Garage Martin
- Prise en charge
- Marquer réglée
- Le conducteur suit l'avancement dans son application : Envoyée, Prise en charge, Réglée. Une réparation peut être ajoutée au coût en marquant l'anomalie réglée.
- Réglées ce mois : 3
- Ouvrir l'activité
- 2
- 3

## W9. Détail · Amendes et sinistres (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-09.png`. Intention : *Les amendes à désigner avec le conducteur trouvé d'après l'affectation et la date limite ; les sinistres en cours et leur étape.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Amendes et sinistres
- Amendes à désigner · 2
- Excès de vitesse · Renault Master
- 12 déc. à 8:47 · conducteur : Karim B. d'après l'affectation
- 135 €
- Avant le 26 janv.
- Désigner Karim B.
- Stationnement · Peugeot Partner
- 9 déc. à 14:10 · conducteur : Inès D. d'après l'affectation
- 35 €
- Avant le 23 janv.
- Désigner Inès D.
- Sinistres en cours · 1
- Accrochage parking · Ford Transit
- 3 nov. · Sara M. · constat amiable envoyé à AXA Pro
- Chez l'assureur · étape 3 sur 5
- La désignation se fait sur antai.gouv.fr : Prime Fleet prépare les informations à recopier et garde la trace une fois la désignation faite.
- 45 jours pour désigner à partir de l'avis
- Ouvrir Sinistres et amendes
- 2
- 3

## W10. Détail · Kilométrage non saisi (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-10.png`. Intention : *Les conducteurs sans relevé depuis 3 jours ou plus, et la relance immédiate en plus du rappel automatique.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Kilométrage non saisi · 2
- LT
- Léa T. · Renault Clio
- Dernier relevé lundi 14 déc. à 18:05 · 22 140 km
- Depuis 5 jours
- Relancer
- MU
- Marc U. · Renault Kangoo
- Dernier relevé mardi 15 déc. à 17:30 · 58 730 km
- Depuis 4 jours
- Relancer
- Un rappel automatique part par e-mail après 3 jours sans relevé (Réglages › Application conducteur). « Relancer » en envoie un tout de suite.
- Le dernier rappel automatique est parti ce matin à 8:00
- Relancer les 2
- 2
- 3

## W11. Détail · Abonnement (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-11.png`. Intention : *Le forfait, son taux d'utilisation, le prochain prélèvement et les dernières factures.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Véhicules
- Conducteurs
- Échéances
- Coûts
- Aide
- Transports Martin
- Sam. 19 déc. 13:02
- Aujourd'hui
- Échéances
- Activité
- Exporter
- ＋ Ajouter
- 2 échéances à traiter cette semaine
- 12 véhicules et 9 conducteurs suivis. Tout le reste est à jour.
- En retard
- 1
- Sous 30 jours
- 5
- Véhicules immobilisés
- 1
- Factures à vérifier
- 3
- Urgent
- Contrôle technique · Renault Master
- GE-482-KL · conduit par Karim B.
- Dépassé de 2 j
- Prendre RDV
- Assurance · Peugeot Partner
- FT-219-RB · contrat AXA Pro
- Dans 4 jours
- Renouveler
- Ce mois-ci
- Vidange · Citroën Jumpy
- HB-730-TZ · à 30 000 km, compteur 29 410 km
- Dans 590 km
- Planifier
- Permis C · Sara M.
- Visite médicale obligatoire
- Dans 18 jours
- Prévenir Sara
- Pneus hiver · Ford Transit
- EK-115-QP · montage avant le 15 janvier
- Dans 27 jours
- Planifier
- Rappels envoyés par e-mail 30, 15 et 3 jours avant chaque échéance
- Voir les 23 échéances
- Flotte
- 12
- véhicules
- 10 en service
- 1 en atelier
- 1 libre
- Conducteurs
- 9actifs
- KB
- SM
- ID
- JP
- LT
- +4
- En congé
- 1
- Sans véhicule
- 1
- Coût réel · décembre
- Voir les coûts
- 4 236 €
- 0,23 €/km en moyenne
- −4 % par rapport à nov.
- juil
- août
- sept
- oct
- nov
- déc
- Coût au km, les plus chers
- Master
- 0,41 €
- Transit
- 0,26 €
- Jumpy
- 0,21 €
- Carburant
- Assurance
- Entretien
- Réparations
- Rendez-vous pris
- SAMEDI
- 19
- 3 rendez-vous dans les 3 semaines
- Pneus hiver · Ford Transit
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Contrôle technique · Renault Master
- Lun. 28 déc. à 14:00 · Dekra Pantin
- Visite médicale · Sara M.
- Mer. 6 janv. à 10:30
- Kilomètres · déc.
- 18 240
- +6 % par rapport à nov.
- 8,9 L/100 km en moyenne
- S49
- S50
- S51
- S52
- Factures à vérifier
- 3
- Lues automatiquement, à valider.
- Total · 68,40 €
- Karim B. · 4 min · Vérifier
- Activité des conducteurs
- Tout voir
- Karim B. a envoyé une facture
- il y a 4 min
- Total Énergies · 68,40 € Lue automatiquement
- Anomalie · Citroën Jumpy
- il y a 1 h
- Voyant pression des pneus · 2 photos
- Inès D. a saisi son kilométrage
- 8:12
- Peugeot Partner · 41 288 km
- Julien P. a ajouté un plein
- hier 18:20
- Citroën Jumpy · 52 L · 94,10 €
- Sara M. a saisi son kilométrage
- hier 18:42
- Ford Transit · 64 905 km
- Anomalies
- 2ouvertes
- Jumpy · pneus
- Envoyée · il y a 1 h
- Master · freins
- Prise en charge · 16 déc.
- Amendes et sinistres
- 2à désigner
- La première avant le 26 janvier
- Sinistre · Ford Transit
- Chez l'assureur
- Kilométrage non saisi
- 2conducteurs
- Sans relevé depuis 3 jours
- Léa T. · Clio
- dernier relevé lundi
- Relancer par e-mail
- Abonnement
- Jusqu'à 15 véhicules
- 59 € HT par mois
- 12 véhicules sur 15
- 80 %
- Prochain prélèvement le 29 déc.
- Abonnement
- Forfait
- 15 véhicules
- Utilisés
- 12 sur 15
- Prochain prélèvement
- 29 déc.
- Au 16e véhicule, Prime Fleet propose le forfait jusqu'à 30 véhicules, au prorata.
- Dernières factures
- Facture PF-2026-0412
- 29 nov. 2026
- 70,80 €
- PDF
- Facture PF-2026-0378
- 29 oct. 2026
- 70,80 €
- PDF
- Prélèvement SEPA · FR76 •••• 4521
- Changer de forfait
- Ouvrir Réglages
- 2
- 3

## W12. Conducteur · Détail de « Mon véhicule » (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-12.png`. Intention : *Le même geste côté conducteur : ses échéances, ses documents et deux raccourcis.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Saisir le kilométrage
- Ce soir, comme chaque jour
- Réglé récemment
- Rétroviseur fissuré signalé
- Réglé par Claire le 16 déc.
- Mon véhicule
- Ford Transit
- EK-115-QP · 64 905 km
- Vidange
- dans 1 240 km
- Contrôle tech.
- 28 avril
- Mes kilomètres · déc.
- 1 840
- Dernier relevé hier à 18:42
- S49
- S50
- S51
- S52
- Dernier plein
- 52litres
- 94,10 € · Total Énergies
- Jeudi 17 déc.
- 6 pleins ce mois-ci
- Mes factures
- 4ce mois
- Norauto · 312 €
- Acceptée · lundi
- Total · 68,40 €
- À vérifier · hier
- Message de Claire, gestionnaire
- RDV pneus confirmé
- Mardi 9 h chez Norauto, laissez les clés à l'accueil.
- il y a 20 min
- Mes anomalies
- Aucune en cours
- La dernière a été réglée le 16 déc.
- Mes amendes
- Aucune amende
- Vous seriez prévenu ici et par e-mail.
- Mon véhicule · Ford Transit
- Compteur
- 64 905 km
- Ce mois
- 1 840 km
- Consommation
- 9,4 L/100
- Prochaines échéances
- Pneus hiver
- Mar. 22 déc. à 9:00 · Norauto Bobigny
- Dans 3 jours
- Vidange
- À 66 145 km
- Dans 1 240 km
- Contrôle technique
- Dernier le 28 avril 2026
- 28 avril
- Documents
- Carte grise
- Voir
- Attestation d'assurance
- Voir
- Affecté depuis le 1er septembre
- Signaler une anomalie
- Saisir le kilométrage
- 1

## W13. Conducteur · Détail de « Mes kilomètres » (ordinateur)

Capture : `docs/maquettes/ecrans/details-ordinateur-13.png`. Intention : *Ses derniers relevés jour par jour, sa moyenne et ses pleins.*

### Textes dans l'ordre
- Prime Fleet
- Fichier
- Mon véhicule
- Saisir
- Aide
- Sara Martin
- Sam. 19 déc. 13:12
- Prime Fleet
- Mon historique
- Bonjour Sara
- Samedi 19 décembre. Votre dernière saisie date d'hier soir.
- Ford Transit
- F
- EK-115-QP
- 64 905 km · dernière saisie hier à 18:42
- Véhicule en règle
- Saisir le kilométrage
- Compteur de ce soir
- Ajouter un plein
- Litres et montant
- Envoyer une facture
- Photo ou fichier PDF
- Signaler une anomalie
- Avec des photos
- Glissez une facture ici : elle sera lue automatiquement et envoyée à votre gestionnaire.
- À faire
- Visite médicale du permis C
- Avant le 6 janvier · un rappel vous a été envoyé
- Montage des pneus hiver
- Mardi 22 déc. à 9 h · Norauto Bobigny
- Saisir le kilométrage
- Ce soir, comme chaque jour
- Réglé récemment
- Rétroviseur fissuré signalé
- Réglé par Claire le 16 déc.
- Mon véhicule
- Ford Transit
- EK-115-QP · 64 905 km
- Vidange
- dans 1 240 km
- Contrôle tech.
- 28 avril
- Mes kilomètres · déc.
- 1 840
- Dernier relevé hier à 18:42
- S49
- S50
- S51
- S52
- Dernier plein
- 52litres
- 94,10 € · Total Énergies
- Jeudi 17 déc.
- 6 pleins ce mois-ci
- Mes factures
- 4ce mois
- Norauto · 312 €
- Acceptée · lundi
- Total · 68,40 €
- À vérifier · hier
- Message de Claire, gestionnaire
- RDV pneus confirmé
- Mardi 9 h chez Norauto, laissez les clés à l'accueil.
- il y a 20 min
- Mes anomalies
- Aucune en cours
- La dernière a été réglée le 16 déc.
- Mes amendes
- Aucune amende
- Vous seriez prévenu ici et par e-mail.
- Mes kilomètres · décembre
- Ce mois
- 1 840 km
- Moyenne par jour
- 97 km
- Pleins
- 6
- Derniers relevés
- Hier à 18:42
- 64 905 km
- + 112 km
- Jeudi 17 à 18:30
- 64 793 km
- + 96 km
- Mercredi 16 à 18:12
- 64 697 km
- + 104 km
- Mardi 15 à 18:40
- 64 593 km
- + 88 km
- Saisi chaque soir depuis l'application
- Saisir le kilométrage
- 1

## WM1. Gestionnaire · Coût du mois (mobile)

Capture : `docs/maquettes/ecrans/details-mobile-01.png`. Intention : *Le même contenu que sur l'ordinateur, en une colonne.*

### Textes dans l'ordre
- 13:40
- Coût · décembre
- ✕
- Total
- 4 236 €
- Coût moyen
- 0,23 €/km
- juil
- août
- sept
- oct
- nov
- déc
- Par véhicule
- Renault Master
- 2 880 km · 0,41 €/km
- 1 180 €
- Ford Transit
- 2 470 km · 0,26 €/km
- 642 €
- Citroën Jumpy
- 2 510 km · 0,21 €/km
- 528 €
- Peugeot Partner
- 2 230 km · 0,18 €/km
- 401 €
- Ouvrir Coûts

## WM2. Gestionnaire · Anomalies (mobile)

Capture : `docs/maquettes/ecrans/details-mobile-02.png`. Intention : *Les gestes restent à portée du pouce.*

### Textes dans l'ordre
- 13:40
- Anomalies · 2
- ✕
- Jumpy · voyant pneus
- Julien P. · 12:02 · « À voir vite »
- Envoyée
- Trafic · bruit au freinage
- Nadia B. · 16 déc. · ne doit pas rouler
- Prise en charge
- Prendre en charge
- Ouvrir l'activité

## WM3. Conducteur · Mon véhicule (mobile)

Capture : `docs/maquettes/ecrans/details-mobile-03.png`. Intention : *Échéances, documents et raccourci.*

### Textes dans l'ordre
- 13:40
- Mon véhicule
- ✕
- Ford Transit · EK-115-QP · 64 905 km
- Pneus hiver
- Mar. 22 déc. à 9:00 · Norauto
- 3 jours
- Vidange
- À 66 145 km
- 1 240 km
- Assurance
- AXA Pro
- 31 mars
- Contrôle technique
- 28 avril
- Documents
- Carte grise
- Attestation d'assurance
- Saisir le kilométrage

