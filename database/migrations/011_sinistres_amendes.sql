-- Prime Fleet — Migration 011 : sinistres, amendes, données de désignation et réglages.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id. Montants en centimes.

ALTER TABLE utilisateurs
  ADD COLUMN date_naissance DATE NULL AFTER disponibilite,
  ADD COLUMN lieu_naissance VARCHAR(120) NULL AFTER date_naissance,
  ADD COLUMN adresse_postale VARCHAR(255) NULL AFTER lieu_naissance,
  ADD COLUMN permis_numero VARCHAR(40) NULL AFTER adresse_postale,
  ADD COLUMN permis_delivre_le DATE NULL AFTER permis_numero,
  ADD COLUMN permis_autorite VARCHAR(120) NULL AFTER permis_delivre_le;

CREATE TABLE amendes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NULL,
  conducteur_id CHAR(36) NULL,
  conducteur_propose_id CHAR(36) NULL,
  raison_proposition VARCHAR(255) NULL,
  numero_avis VARCHAR(40) NOT NULL,
  date_infraction DATETIME NOT NULL,
  date_avis DATE NOT NULL,
  lieu VARCHAR(180) NULL,
  infraction VARCHAR(160) NOT NULL,
  montant_forfaitaire_centimes INT UNSIGNED NOT NULL,
  montant_minore_centimes INT UNSIGNED NULL,
  montant_majore_centimes INT UNSIGNED NULL,
  date_limite_minore DATE NULL,
  date_limite_designation DATE NULL,
  points TINYINT UNSIGNED NOT NULL DEFAULT 0,
  plaque_lue VARCHAR(20) NULL,
  lue_automatiquement TINYINT(1) NOT NULL DEFAULT 0,
  statut ENUM('a_designer','designee','payee','contestee','classee') NOT NULL DEFAULT 'a_designer',
  designee_le DATE NULL,
  designee_par CHAR(36) NULL,
  conducteur_prevenu_le DATETIME NULL,
  payee_montant_centimes INT UNSIGNED NULL,
  payee_le DATE NULL,
  payee_moyen VARCHAR(80) NULL,
  justificatif_nom VARCHAR(120) NULL,
  justificatif_chemin VARCHAR(255) NULL,
  justificatif_mime VARCHAR(80) NULL,
  justificatif_taille INT UNSIGNED NULL,
  justificatif_sha256 CHAR(64) NULL,
  contestation_motif ENUM('plaque_usurpee','vehicule_vendu','vehicule_vole','autre') NULL,
  contestation_explication VARCHAR(500) NULL,
  contestation_envoyee_le DATE NULL,
  contestation_reference VARCHAR(80) NULL,
  avis_nom VARCHAR(120) NULL,
  avis_chemin VARCHAR(255) NULL,
  avis_miniature VARCHAR(255) NULL,
  avis_mime VARCHAR(80) NULL,
  avis_taille INT UNSIGNED NULL,
  avis_sha256 CHAR(64) NULL,
  depense_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_amende_numero (entreprise_id, numero_avis),
  KEY idx_amende_statut (entreprise_id, statut, date_infraction),
  KEY idx_amende_vehicule (entreprise_id, vehicule_id, date_infraction),
  KEY idx_amende_conducteur (entreprise_id, conducteur_id, date_infraction),
  KEY idx_amende_limite_designation (entreprise_id, statut, date_limite_designation),
  CONSTRAINT fk_amende_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_amende_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE SET NULL,
  CONSTRAINT fk_amende_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_amende_conducteur_propose FOREIGN KEY (conducteur_propose_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_amende_designee_par FOREIGN KEY (designee_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_amende_depense FOREIGN KEY (depense_id)
    REFERENCES depenses (id) ON DELETE SET NULL,
  CONSTRAINT fk_amende_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE amende_pieces (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  amende_id CHAR(36) NOT NULL,
  nom_affiche VARCHAR(120) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  mime VARCHAR(80) NOT NULL,
  taille INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_amende_piece (entreprise_id, amende_id, cree_le),
  CONSTRAINT fk_amende_piece_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_amende_piece_amende FOREIGN KEY (amende_id)
    REFERENCES amendes (id) ON DELETE CASCADE,
  CONSTRAINT fk_amende_piece_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE amende_evenements (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  amende_id CHAR(36) NOT NULL,
  type VARCHAR(40) NOT NULL,
  libelle VARCHAR(200) NOT NULL,
  detail VARCHAR(255) NULL,
  date_evenement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  auteur_id CHAR(36) NULL,
  PRIMARY KEY (id),
  KEY idx_amende_evt (entreprise_id, amende_id, date_evenement),
  CONSTRAINT fk_amende_evt_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_amende_evt_amende FOREIGN KEY (amende_id)
    REFERENCES amendes (id) ON DELETE CASCADE,
  CONSTRAINT fk_amende_evt_auteur FOREIGN KEY (auteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sinistres (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NULL,
  declare_par CHAR(36) NULL,
  declare_par_role ENUM('gestionnaire','conducteur') NOT NULL DEFAULT 'gestionnaire',
  type ENUM('accrochage','collision','bris_de_glace','vol','vandalisme','autre') NOT NULL,
  titre VARCHAR(120) NULL,
  date_sinistre DATETIME NOT NULL,
  lieu VARCHAR(180) NULL,
  compteur INT UNSIGNED NULL,
  autre_vehicule TINYINT(1) NOT NULL DEFAULT 0,
  tiers_info VARCHAR(200) NULL,
  blesses TINYINT(1) NOT NULL DEFAULT 0,
  responsabilite ENUM('a_determiner','non_responsable','partagee','responsable') NOT NULL DEFAULT 'a_determiner',
  description VARCHAR(1000) NULL,
  declare_assureur_le DATE NULL,
  numero_dossier VARCHAR(80) NULL,
  statut ENUM('declare','chez_assureur','clos') NOT NULL DEFAULT 'declare',
  devis_centimes INT UNSIGNED NULL,
  cout_reparations_centimes INT UNSIGNED NULL,
  remboursement_centimes INT UNSIGNED NULL,
  franchise_centimes INT UNSIGNED NULL,
  reste_a_charge_centimes INT UNSIGNED NULL,
  cloture_le DATE NULL,
  depense_id CHAR(36) NULL,
  client_id CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sinistre_client (entreprise_id, client_id),
  KEY idx_sinistre_statut (entreprise_id, statut, date_sinistre),
  KEY idx_sinistre_vehicule (entreprise_id, vehicule_id, date_sinistre),
  KEY idx_sinistre_conducteur (entreprise_id, conducteur_id, date_sinistre),
  CONSTRAINT fk_sinistre_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_sinistre_declare_par FOREIGN KEY (declare_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_sinistre_depense FOREIGN KEY (depense_id)
    REFERENCES depenses (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sinistre_etapes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  sinistre_id CHAR(36) NOT NULL,
  libelle VARCHAR(180) NOT NULL,
  date_etape DATE NOT NULL,
  note VARCHAR(500) NULL,
  statut ENUM('fait','a_faire') NOT NULL DEFAULT 'fait',
  auteur_id CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sinistre_etape (entreprise_id, sinistre_id, date_etape, cree_le),
  CONSTRAINT fk_sinistre_etape_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_etape_sinistre FOREIGN KEY (sinistre_id)
    REFERENCES sinistres (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_etape_auteur FOREIGN KEY (auteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sinistre_fichiers (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  sinistre_id CHAR(36) NOT NULL,
  etape_id CHAR(36) NULL,
  categorie ENUM('photo','constat_recto','constat_verso','facture','courrier','autre') NOT NULL DEFAULT 'photo',
  nom_affiche VARCHAR(120) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  chemin_miniature VARCHAR(255) NULL,
  mime VARCHAR(80) NOT NULL,
  taille INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  ordre TINYINT UNSIGNED NOT NULL DEFAULT 1,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sinistre_fichier (entreprise_id, sinistre_id, categorie, ordre),
  KEY idx_sinistre_fichier_etape (entreprise_id, etape_id),
  CONSTRAINT fk_sinistre_fichier_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_fichier_sinistre FOREIGN KEY (sinistre_id)
    REFERENCES sinistres (id) ON DELETE CASCADE,
  CONSTRAINT fk_sinistre_fichier_etape FOREIGN KEY (etape_id)
    REFERENCES sinistre_etapes (id) ON DELETE SET NULL,
  CONSTRAINT fk_sinistre_fichier_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sinistres_amendes_reglages (
  entreprise_id CHAR(36) NOT NULL,
  rappeler_amendes TINYINT(1) NOT NULL DEFAULT 1,
  rappeler_sinistres TINYINT(1) NOT NULL DEFAULT 1,
  prevenir_conducteur TINYINT(1) NOT NULL DEFAULT 1,
  assureur_nom VARCHAR(120) NULL,
  assureur_contrat VARCHAR(80) NULL,
  assureur_telephone VARCHAR(40) NULL,
  assureur_email VARCHAR(160) NULL,
  franchise_centimes INT UNSIGNED NULL,
  lecture_auto_avis TINYINT(1) NOT NULL DEFAULT 1,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (entreprise_id),
  CONSTRAINT fk_sa_reglages_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rappels_sinistres_amendes_envoyes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  sujet_type ENUM('amende_30j','amende_10j','sinistre_assureur') NOT NULL,
  sujet_id CHAR(36) NOT NULL,
  date_envoi DATE NOT NULL,
  envoye_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rappel_sa_jour (entreprise_id, sujet_type, sujet_id, date_envoi),
  KEY idx_rappel_sa_entreprise (entreprise_id, envoye_le),
  CONSTRAINT fk_rappel_sa_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catégories de dépenses « Amendes » et « Sinistres » pour chaque entreprise existante si absentes.
INSERT IGNORE INTO categories_depense (id, entreprise_id, nom, actif)
SELECT
  LOWER(CONCAT(
    SUBSTR(MD5(CONCAT(e.id, '-cat-amendes')), 1, 8), '-',
    SUBSTR(MD5(CONCAT(e.id, '-cat-amendes')), 9, 4), '-4',
    SUBSTR(MD5(CONCAT(e.id, '-cat-amendes')), 14, 3), '-8',
    SUBSTR(MD5(CONCAT(e.id, '-cat-amendes')), 18, 3), '-',
    SUBSTR(MD5(CONCAT(e.id, '-cat-amendes')), 21, 12)
  )),
  e.id,
  'Amendes',
  1
FROM entreprises e
WHERE NOT EXISTS (
  SELECT 1 FROM categories_depense c WHERE c.entreprise_id = e.id AND c.nom = 'Amendes'
);

INSERT IGNORE INTO categories_depense (id, entreprise_id, nom, actif)
SELECT
  LOWER(CONCAT(
    SUBSTR(MD5(CONCAT(e.id, '-cat-sinistres')), 1, 8), '-',
    SUBSTR(MD5(CONCAT(e.id, '-cat-sinistres')), 9, 4), '-4',
    SUBSTR(MD5(CONCAT(e.id, '-cat-sinistres')), 14, 3), '-8',
    SUBSTR(MD5(CONCAT(e.id, '-cat-sinistres')), 18, 3), '-',
    SUBSTR(MD5(CONCAT(e.id, '-cat-sinistres')), 21, 12)
  )),
  e.id,
  'Sinistres',
  1
FROM entreprises e
WHERE NOT EXISTS (
  SELECT 1 FROM categories_depense c WHERE c.entreprise_id = e.id AND c.nom = 'Sinistres'
);
