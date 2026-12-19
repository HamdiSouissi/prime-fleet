-- Prime Fleet — Migration 003 : véhicules, affectations datées, qualifications et documents.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id.

ALTER TABLE utilisateurs
  ADD COLUMN disponibilite ENUM('active','conge') NOT NULL DEFAULT 'active' AFTER actif;

CREATE TABLE vehicules (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  marque VARCHAR(60) NOT NULL,
  modele VARCHAR(80) NOT NULL,
  version VARCHAR(80) NULL,
  plaque VARCHAR(15) NOT NULL,
  pays_plaque CHAR(2) NOT NULL DEFAULT 'FR',
  categorie ENUM('utilitaire','voiture','poids_lourd') NOT NULL DEFAULT 'utilitaire',
  energie ENUM('diesel','essence','electrique','hybride','gpl','gnv') NOT NULL DEFAULT 'diesel',
  annee SMALLINT UNSIGNED NULL,
  puissance_ch SMALLINT UNSIGNED NULL,
  kilometrage INT UNSIGNED NOT NULL DEFAULT 0,
  date_releve_km DATE NULL,
  statut ENUM('en_service','en_atelier') NOT NULL DEFAULT 'en_service',
  archive_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicule_entreprise_plaque (entreprise_id, plaque),
  KEY idx_vehicule_entreprise_statut (entreprise_id, archive_le, statut),
  KEY idx_vehicule_entreprise_categorie (entreprise_id, archive_le, categorie),
  CONSTRAINT fk_vehicule_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE affectations (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NOT NULL,
  debut DATE NOT NULL,
  fin DATE NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_affectation_vehicule (entreprise_id, vehicule_id, fin, debut),
  KEY idx_affectation_conducteur (entreprise_id, conducteur_id, fin, debut),
  CONSTRAINT fk_affectation_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_affectation_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_affectation_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_affectation_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE qualifications (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NOT NULL,
  type ENUM('permis_B','permis_C','permis_CE','permis_D','visite_medicale','fco','carte_conducteur','adr','caces') NOT NULL,
  date_obtention DATE NULL,
  date_expiration DATE NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_qualification_conducteur_type (entreprise_id, conducteur_id, type),
  KEY idx_qualification_expiration (entreprise_id, date_expiration),
  CONSTRAINT fk_qualification_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_qualification_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE documents (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  cible_type ENUM('vehicule','conducteur') NOT NULL,
  cible_id CHAR(36) NOT NULL,
  type ENUM('carte_grise','attestation_assurance','controle_technique','constat','permis_recto','permis_verso','attestation_fco','carte_conducteur','autre') NOT NULL,
  nom_affiche VARCHAR(120) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  chemin_miniature VARCHAR(255) NULL,
  mime VARCHAR(80) NOT NULL,
  taille INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  date_expiration DATE NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_document_chemin (chemin_stockage),
  KEY idx_document_cible (entreprise_id, cible_type, cible_id, cree_le),
  KEY idx_document_expiration (entreprise_id, date_expiration),
  CONSTRAINT fk_document_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_document_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
