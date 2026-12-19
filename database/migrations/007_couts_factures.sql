-- Prime Fleet — Migration 006 : coûts, dépenses, factures (justificatifs lus par IA), catégories personnelles.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id. Montants en centimes.

CREATE TABLE categories_depense (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  nom VARCHAR(60) NOT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorie_depense_nom (entreprise_id, nom),
  CONSTRAINT fk_categorie_depense_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Une facture est un fichier justificatif (photo ou PDF). Elle est lue par l'IA (statut en_lecture -> a_verifier
-- ou illisible), puis validée en dépense, refusée, ou simplement jointe à une dépense saisie à la main.
CREATE TABLE factures (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  statut ENUM('en_lecture','a_verifier','illisible','validee','refusee','justificatif') NOT NULL,
  nom_affiche VARCHAR(120) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  chemin_miniature VARCHAR(255) NULL,
  mime VARCHAR(80) NOT NULL,
  taille INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  lecture_debut DATETIME NULL,
  lecture_fin DATETIME NULL,
  lecture_essais TINYINT UNSIGNED NOT NULL DEFAULT 0,
  fournisseur VARCHAR(120) NULL,
  date_facture DATE NULL,
  categorie ENUM('carburant','assurance','entretien','reparations','autre') NULL,
  montant_centimes INT UNSIGNED NULL,
  tva_centimes INT UNSIGNED NULL,
  litres DECIMAL(8,2) NULL,
  km INT UNSIGNED NULL,
  plaque_lue VARCHAR(20) NULL,
  vehicule_id CHAR(36) NULL,
  doublon_de CHAR(36) NULL,
  motif_refus ENUM('doublon','hors_flotte','autre') NULL,
  precision_refus VARCHAR(200) NULL,
  depense_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  valide_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_facture_statut (entreprise_id, statut, cree_le),
  KEY idx_facture_vehicule (entreprise_id, vehicule_id),
  KEY idx_facture_depense (entreprise_id, depense_id),
  CONSTRAINT fk_facture_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_facture_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE SET NULL,
  CONSTRAINT fk_facture_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_facture_valide_par FOREIGN KEY (valide_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- vehicule_id NULL = dépense répartie sur toute la flotte (assurance de flotte).
CREATE TABLE depenses (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NULL,
  conducteur_id CHAR(36) NULL,
  categorie ENUM('carburant','assurance','entretien','reparations','autre') NOT NULL,
  categorie_perso_id CHAR(36) NULL,
  libelle VARCHAR(120) NULL,
  date_depense DATE NOT NULL,
  montant_centimes INT UNSIGNED NOT NULL,
  tva_centimes INT UNSIGNED NULL,
  fournisseur VARCHAR(120) NULL,
  note VARCHAR(200) NULL,
  km INT UNSIGNED NULL,
  litres DECIMAL(8,2) NULL,
  facture_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_depense_date (entreprise_id, date_depense),
  KEY idx_depense_vehicule (entreprise_id, vehicule_id, date_depense),
  KEY idx_depense_conducteur (entreprise_id, conducteur_id, date_depense),
  KEY idx_depense_facture (entreprise_id, facture_id),
  CONSTRAINT fk_depense_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_depense_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_depense_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_depense_categorie_perso FOREIGN KEY (categorie_perso_id)
    REFERENCES categories_depense (id) ON DELETE SET NULL,
  CONSTRAINT fk_depense_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lecture_reglages (
  entreprise_id CHAR(36) NOT NULL,
  lecture_auto TINYINT(1) NOT NULL DEFAULT 1,
  vehicule_propose ENUM('automatique','plaque','conducteur') NOT NULL DEFAULT 'automatique',
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (entreprise_id),
  CONSTRAINT fk_lecture_reglages_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
