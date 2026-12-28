-- Espace super admin (/admin/) : comptes, sessions, consultations, virements, journal et revenus.
-- Compatible MySQL et MariaDB, sans déclencheur.

CREATE TABLE administrateurs (
  id CHAR(36) NOT NULL,
  email VARCHAR(190) NOT NULL,
  prenom VARCHAR(80) NOT NULL,
  nom VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  totp_secret_chiffre TEXT NOT NULL,
  totp_dernier_pas BIGINT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  derniere_connexion DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_administrateurs_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE administrateurs_codes_secours (
  id CHAR(36) NOT NULL,
  administrateur_id CHAR(36) NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  utilise_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_admin_codes_admin (administrateur_id),
  CONSTRAINT fk_admin_codes_admin FOREIGN KEY (administrateur_id)
    REFERENCES administrateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions_admin (
  id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  administrateur_id CHAR(36) NOT NULL,
  csrf_token CHAR(64) NOT NULL,
  etape ENUM('code','ouverte') NOT NULL,
  essais_code TINYINT UNSIGNED NOT NULL DEFAULT 0,
  user_agent VARCHAR(255) NULL,
  derniere_activite DATETIME NOT NULL,
  expire_le DATETIME NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sessions_admin_token (token_hash),
  KEY idx_sessions_admin_admin (administrateur_id),
  KEY idx_sessions_admin_expire (expire_le),
  CONSTRAINT fk_sessions_admin_admin FOREIGN KEY (administrateur_id)
    REFERENCES administrateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE consultations_admin (
  id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  csrf_token CHAR(64) NOT NULL,
  administrateur_id CHAR(36) NOT NULL,
  utilisateur_id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  expire_le DATETIME NOT NULL,
  terminee_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_consultations_admin_token (token_hash),
  KEY idx_consultations_admin_admin (administrateur_id, terminee_le),
  KEY idx_consultations_admin_entreprise (entreprise_id, terminee_le),
  CONSTRAINT fk_consultations_admin_admin FOREIGN KEY (administrateur_id)
    REFERENCES administrateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_consultations_admin_user FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_consultations_admin_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE virements (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  forfait VARCHAR(40) NOT NULL,
  max_vehicules INT UNSIGNED NOT NULL,
  periodicite ENUM('mensuel','annuel') NOT NULL,
  prix_ht_centimes INT UNSIGNED NOT NULL,
  tva_pourcent TINYINT UNSIGNED NOT NULL DEFAULT 20,
  montant_ttc_centimes INT UNSIGNED NOT NULL,
  reference VARCHAR(80) NOT NULL DEFAULT '',
  recu_le DATE NOT NULL,
  debut DATE NOT NULL,
  fin DATE NOT NULL,
  retire_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_virements_entreprise_periode (entreprise_id, debut, fin),
  KEY idx_virements_recu_le (recu_le),
  CONSTRAINT fk_virements_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Aucune clé étrangère : les lignes survivent à une suppression définitive d'entreprise.
CREATE TABLE journal_admin (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  administrateur_id CHAR(36) NULL,
  administrateur_nom VARCHAR(160) NOT NULL DEFAULT '',
  entreprise_id CHAR(36) NULL,
  entreprise_nom VARCHAR(160) NULL,
  action VARCHAR(64) NOT NULL,
  detail VARCHAR(255) NOT NULL DEFAULT '',
  ip VARCHAR(45) NOT NULL DEFAULT '',
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_journal_admin_cree_le (cree_le),
  KEY idx_journal_admin_entreprise (entreprise_id, cree_le),
  KEY idx_journal_admin_action (action, cree_le)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE revenus_mensuels (
  mois DATE NOT NULL,
  revenu_ht_centimes BIGINT UNSIGNED NOT NULL,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (mois)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE entreprises
  ADD COLUMN gelee_le DATETIME NULL,
  ADD COLUMN gel_motif VARCHAR(255) NULL,
  ADD COLUMN supprimee_le DATETIME NULL,
  ADD INDEX idx_entreprises_supprimee_le (supprimee_le);

ALTER TABLE rappels_abonnement_envoyes
  MODIFY COLUMN type ENUM(
    'essai_7j',
    'essai_3j',
    'essai_1j',
    'paiement_refuse',
    'lecture_seule',
    'virement_30j',
    'virement_15j',
    'virement_3j',
    'virement_fini',
    'virement_relance'
  ) NOT NULL;
