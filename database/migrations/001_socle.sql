-- Prime Fleet — Migration 001 : socle multi-tenant, comptes, sessions, sécurité et audit.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)) exposés à l'API.

CREATE TABLE entreprises (
  id CHAR(36) NOT NULL,
  nom VARCHAR(120) NOT NULL,
  siret VARCHAR(14) NULL,
  pays CHAR(2) NOT NULL DEFAULT 'FR',
  langue VARCHAR(5) NOT NULL DEFAULT 'fr',
  fuseau VARCHAR(64) NOT NULL DEFAULT 'Europe/Paris',
  statut ENUM('active','suspendue') NOT NULL DEFAULT 'active',
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_entreprise_statut (statut)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE utilisateurs (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  role ENUM('gestionnaire','conducteur') NOT NULL DEFAULT 'conducteur',
  prenom VARCHAR(80) NOT NULL,
  nom VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL,
  telephone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  doit_changer_mdp TINYINT(1) NOT NULL DEFAULT 0,
  actif TINYINT(1) NOT NULL DEFAULT 1,
  derniere_connexion DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_utilisateur_email (email),
  KEY idx_utilisateur_entreprise_role (entreprise_id, role, actif),
  CONSTRAINT fk_utilisateur_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
  id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  utilisateur_id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  csrf_token CHAR(64) NOT NULL,
  user_agent VARCHAR(180) NULL,
  expire_le DATETIME NOT NULL,
  derniere_activite DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_session_token (token_hash),
  KEY idx_session_utilisateur (utilisateur_id),
  KEY idx_session_entreprise (entreprise_id),
  KEY idx_session_expiration (expire_le),
  CONSTRAINT fk_session_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_session_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tentatives_connexion (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NULL,
  ip VARCHAR(45) NOT NULL,
  reussie TINYINT(1) NOT NULL DEFAULT 0,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tentative_email (email, cree_le),
  KEY idx_tentative_ip (ip, cree_le),
  KEY idx_tentative_couple (ip, email, cree_le)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE journal_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entreprise_id CHAR(36) NULL,
  utilisateur_id CHAR(36) NULL,
  action VARCHAR(64) NOT NULL,
  cible_type VARCHAR(40) NULL,
  cible_id CHAR(36) NULL,
  ip VARCHAR(45) NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_entreprise_date (entreprise_id, cree_le),
  KEY idx_audit_action (action, cree_le),
  CONSTRAINT fk_audit_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE SET NULL,
  CONSTRAINT fk_audit_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
