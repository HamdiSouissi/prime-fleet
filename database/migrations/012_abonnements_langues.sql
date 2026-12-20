-- Prime Fleet — Migration 012 : commercialisation (abonnements Stripe, essai 14 j, lecture seule, facturation) et langues.
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id.

ALTER TABLE entreprises
  MODIFY COLUMN siret VARCHAR(20) NULL,
  ADD COLUMN essai_jusquau DATETIME NULL AFTER statut,
  ADD COLUMN abonnement_statut ENUM('essai','actif','impaye','lecture_seule','resilie') NOT NULL DEFAULT 'essai' AFTER essai_jusquau,
  ADD COLUMN forfait VARCHAR(30) NULL AFTER abonnement_statut,
  ADD COLUMN periodicite ENUM('mensuel','annuel') NOT NULL DEFAULT 'mensuel' AFTER forfait,
  ADD COLUMN periode_payee_fin DATETIME NULL AFTER periodicite,
  ADD COLUMN resiliation_pour DATETIME NULL AFTER periode_payee_fin,
  ADD COLUMN impaye_depuis DATETIME NULL AFTER resiliation_pour,
  ADD COLUMN lecture_seule_le DATETIME NULL AFTER impaye_depuis,
  ADD COLUMN suppression_prevue_le DATE NULL AFTER lecture_seule_le,
  ADD COLUMN stripe_customer_id VARCHAR(64) NULL AFTER suppression_prevue_le,
  ADD COLUMN stripe_subscription_id VARCHAR(64) NULL AFTER stripe_customer_id,
  ADD COLUMN raison_sociale VARCHAR(160) NULL AFTER stripe_subscription_id,
  ADD COLUMN codice_fiscale VARCHAR(20) NULL AFTER raison_sociale,
  ADD COLUMN numero_tva VARCHAR(32) NULL AFTER codice_fiscale,
  ADD COLUMN adresse_facturation VARCHAR(255) NULL AFTER numero_tva,
  ADD COLUMN email_facturation VARCHAR(190) NULL AFTER adresse_facturation,
  ADD KEY idx_entreprise_abo_statut (abonnement_statut, essai_jusquau),
  ADD KEY idx_entreprise_suppression (suppression_prevue_le),
  ADD UNIQUE KEY uq_entreprise_stripe_customer (stripe_customer_id),
  ADD UNIQUE KEY uq_entreprise_stripe_sub (stripe_subscription_id);

-- Les entreprises existantes passent en essai de 14 jours à compter de la migration.
UPDATE entreprises
SET abonnement_statut = 'essai',
    essai_jusquau = DATE_ADD(NOW(), INTERVAL 14 DAY)
WHERE essai_jusquau IS NULL;

ALTER TABLE utilisateurs
  ADD COLUMN langue VARCHAR(5) NULL AFTER permis_autorite;

CREATE TABLE stripe_evenements (
  id VARCHAR(100) NOT NULL,
  type VARCHAR(80) NOT NULL,
  recu_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  traite_le DATETIME NULL,
  erreur VARCHAR(500) NULL,
  PRIMARY KEY (id),
  KEY idx_stripe_evt_type (type, recu_le)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE export_tokens (
  token_hash CHAR(64) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  cree_par CHAR(36) NULL,
  chemin_fichier VARCHAR(255) NOT NULL,
  expire_le DATETIME NOT NULL,
  utilise_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_hash),
  KEY idx_export_entreprise (entreprise_id, expire_le),
  CONSTRAINT fk_export_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_export_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rappels_abonnement_envoyes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  type ENUM('essai_7j','essai_3j','essai_1j','paiement_refuse','lecture_seule') NOT NULL,
  date_envoi DATE NOT NULL,
  envoye_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rappel_abo (entreprise_id, type, date_envoi),
  CONSTRAINT fk_rappel_abo_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
