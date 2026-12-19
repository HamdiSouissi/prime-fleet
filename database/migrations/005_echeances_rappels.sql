-- Prime Fleet — Migration 005 : échéances, types d'échéances, historique, rappels e-mail et plaque réutilisable.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id.

-- Plaque : l'unicité ne porte plus que sur les véhicules non archivés, pour pouvoir réutiliser la plaque
-- d'un véhicule archivé. La colonne générée vaut NULL pour un véhicule archivé (NULL n'entre pas en conflit).
ALTER TABLE vehicules
  ADD COLUMN plaque_active VARCHAR(15) GENERATED ALWAYS AS (IF(archive_le IS NULL, plaque, NULL)) VIRTUAL AFTER plaque,
  ADD COLUMN km_initial INT UNSIGNED NULL AFTER kilometrage,
  ADD COLUMN date_km_initial DATE NULL AFTER km_initial;

ALTER TABLE vehicules
  DROP INDEX uq_vehicule_entreprise_plaque,
  ADD UNIQUE KEY uq_vehicule_entreprise_plaque_active (entreprise_id, plaque_active),
  ADD KEY idx_vehicule_entreprise_plaque (entreprise_id, plaque);

-- Premier relevé connu : sert à estimer le rythme kilométrique (échéances d'entretien au kilomètre).
UPDATE vehicules SET km_initial = kilometrage, date_km_initial = DATE(cree_le) WHERE km_initial IS NULL;

CREATE TABLE types_echeance (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  code VARCHAR(30) NULL,
  categorie ENUM('controle_technique','assurance','entretien','pneus','permis','equipements') NOT NULL,
  nom VARCHAR(60) NOT NULL,
  description VARCHAR(200) NULL,
  cible ENUM('vehicule','conducteur') NOT NULL DEFAULT 'vehicule',
  frequence_mois SMALLINT UNSIGNED NULL,
  frequence_km INT UNSIGNED NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  systeme TINYINT(1) NOT NULL DEFAULT 0,
  ordre SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_type_echeance_nom (entreprise_id, nom),
  KEY idx_type_echeance_entreprise (entreprise_id, actif, ordre),
  CONSTRAINT fk_type_echeance_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE echeances (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  type_id CHAR(36) NOT NULL,
  cible_type ENUM('vehicule','conducteur') NOT NULL,
  vehicule_id CHAR(36) NULL,
  conducteur_id CHAR(36) NULL,
  qualification_id CHAR(36) NULL,
  titre VARCHAR(120) NULL,
  mode ENUM('date','km') NOT NULL DEFAULT 'date',
  date_echeance DATE NULL,
  km_echeance INT UNSIGNED NULL,
  repetition_mois SMALLINT UNSIGNED NULL,
  repetition_km INT UNSIGNED NULL,
  statut ENUM('a_faire','rdv_pris','fait','annulee') NOT NULL DEFAULT 'a_faire',
  rdv_le DATETIME NULL,
  rdv_lieu VARCHAR(120) NULL,
  rdv_note VARCHAR(200) NULL,
  rdv_prevenir TINYINT(1) NOT NULL DEFAULT 0,
  note VARCHAR(200) NULL,
  fait_le DATE NULL,
  fait_km INT UNSIGNED NULL,
  fait_lieu VARCHAR(120) NULL,
  resultat ENUM('favorable','contre_visite','defavorable') NULL,
  precedente_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_echeance_qualification (qualification_id),
  KEY idx_echeance_statut_date (entreprise_id, statut, date_echeance),
  KEY idx_echeance_vehicule (entreprise_id, vehicule_id, statut),
  KEY idx_echeance_conducteur (entreprise_id, conducteur_id, statut),
  KEY idx_echeance_type (entreprise_id, type_id),
  CONSTRAINT fk_echeance_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_echeance_type FOREIGN KEY (type_id)
    REFERENCES types_echeance (id) ON DELETE CASCADE,
  CONSTRAINT fk_echeance_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_echeance_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_echeance_qualification FOREIGN KEY (qualification_id)
    REFERENCES qualifications (id) ON DELETE SET NULL,
  CONSTRAINT fk_echeance_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE echeance_evenements (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  echeance_id CHAR(36) NOT NULL,
  type ENUM('creation','rdv','rdv_modifie','rdv_annule','fait','report','annulation') NOT NULL,
  acteur_id CHAR(36) NULL,
  date_avant DATE NULL,
  date_apres DATE NULL,
  motif VARCHAR(300) NULL,
  detail VARCHAR(300) NULL,
  document_id CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_evenement_echeance (entreprise_id, echeance_id, cree_le),
  CONSTRAINT fk_evenement_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_evenement_echeance FOREIGN KEY (echeance_id)
    REFERENCES echeances (id) ON DELETE CASCADE,
  CONSTRAINT fk_evenement_acteur FOREIGN KEY (acteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_evenement_document FOREIGN KEY (document_id)
    REFERENCES documents (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rappels_reglages (
  entreprise_id CHAR(36) NOT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  paliers VARCHAR(40) NOT NULL DEFAULT '30,15,3',
  heure_envoi TIME NOT NULL DEFAULT '07:30:00',
  relance_lundi TINYINT(1) NOT NULL DEFAULT 1,
  veille_rdv TINYINT(1) NOT NULL DEFAULT 1,
  dest_gestionnaires TINYINT(1) NOT NULL DEFAULT 1,
  dest_conducteur TINYINT(1) NOT NULL DEFAULT 1,
  adresse_supplementaire VARCHAR(190) NULL,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (entreprise_id),
  CONSTRAINT fk_rappels_reglages_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rappels_envoyes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  echeance_id CHAR(36) NOT NULL,
  palier VARCHAR(20) NOT NULL,
  cle VARCHAR(20) NOT NULL,
  destinataire VARCHAR(190) NOT NULL,
  statut ENUM('envoye','echec') NOT NULL DEFAULT 'envoye',
  envoye_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rappel (echeance_id, palier, cle, destinataire),
  KEY idx_rappel_entreprise (entreprise_id, envoye_le),
  CONSTRAINT fk_rappel_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_rappel_echeance FOREIGN KEY (echeance_id)
    REFERENCES echeances (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Types d'échéances par défaut pour les entreprises existantes (les nouvelles les reçoivent à l'inscription).
INSERT INTO types_echeance (id, entreprise_id, code, categorie, nom, description, cible, frequence_mois, frequence_km, systeme, ordre)
-- Identifiant au format v4 (le contrôle d'identifiant de l'API n'accepte que ce format ; UUID() de MariaDB produit un v1).
SELECT CONCAT(SUBSTR(UUID(), 1, 14), '4', SUBSTR(UUID(), 16)), e.id, t.code, t.categorie, t.nom, t.description, t.cible, t.frequence_mois, t.frequence_km, 1, t.ordre
FROM entreprises e
CROSS JOIN (
  SELECT 'controle_technique' AS code, 'controle_technique' AS categorie, 'Contrôle technique' AS nom,
         'Obligatoire, le véhicule ne doit pas circuler sans' AS description, 'vehicule' AS cible,
         24 AS frequence_mois, NULL AS frequence_km, 1 AS ordre
  UNION ALL SELECT 'assurance', 'assurance', 'Assurance', 'Renouvellement du contrat', 'vehicule', 12, NULL, 2
  UNION ALL SELECT 'entretien', 'entretien', 'Entretien', 'Vidange, révision : selon la date ou le kilométrage', 'vehicule', 12, 30000, 3
  UNION ALL SELECT 'pneus', 'pneus', 'Pneus', 'Montage été et hiver', 'vehicule', 6, NULL, 4
  UNION ALL SELECT 'equipements', 'equipements', 'Équipements', 'Extincteur, trousse de secours, chronotachygraphe', 'vehicule', 12, NULL, 5
  UNION ALL SELECT 'permis', 'permis', 'Permis et visites', 'Visite médicale, FCO, carte conducteur', 'conducteur', NULL, NULL, 6
) t;
