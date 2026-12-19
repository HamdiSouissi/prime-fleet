-- Prime Fleet — Migration 010 : espace conducteur (relevés km, pleins, anomalies, photos, messages, réglages).
-- InnoDB, utf8mb4_unicode_ci, identifiants UUID v4 (CHAR(36)), cloisonnement entreprise_id. Montants en centimes.

CREATE TABLE releves_km (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NULL,
  valeur INT UNSIGNED NOT NULL,
  valeur_precedente INT UNSIGNED NULL,
  releve_le DATETIME NOT NULL,
  source ENUM('conducteur','gestionnaire','plein','facture') NOT NULL DEFAULT 'conducteur',
  statut ENUM('ok','a_verifier','corrige','compteur_change') NOT NULL DEFAULT 'ok',
  valeur_corrigee INT UNSIGNED NULL,
  corrige_par CHAR(36) NULL,
  corrige_le DATETIME NULL,
  photo_chemin VARCHAR(255) NULL,
  photo_miniature VARCHAR(255) NULL,
  photo_mime VARCHAR(80) NULL,
  photo_taille INT UNSIGNED NULL,
  photo_sha256 CHAR(64) NULL,
  client_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_releve_client (entreprise_id, client_id),
  KEY idx_releve_vehicule_date (entreprise_id, vehicule_id, releve_le),
  KEY idx_releve_conducteur_date (entreprise_id, conducteur_id, releve_le),
  KEY idx_releve_statut (entreprise_id, statut, releve_le),
  CONSTRAINT fk_releve_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_releve_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_releve_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_releve_corrige_par FOREIGN KEY (corrige_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_releve_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pleins (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NULL,
  carburant ENUM('gazole','essence','electrique') NOT NULL DEFAULT 'gazole',
  litres DECIMAL(8,2) NOT NULL,
  montant_centimes INT UNSIGNED NOT NULL,
  compteur INT UNSIGNED NULL,
  conso_l_100 DECIMAL(5,2) NULL,
  station VARCHAR(120) NULL,
  plein_le DATETIME NOT NULL,
  facture_id CHAR(36) NULL,
  depense_id CHAR(36) NULL,
  releve_km_id CHAR(36) NULL,
  client_id CHAR(36) NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_plein_client (entreprise_id, client_id),
  KEY idx_plein_vehicule_date (entreprise_id, vehicule_id, plein_le),
  KEY idx_plein_conducteur_date (entreprise_id, conducteur_id, plein_le),
  KEY idx_plein_facture (entreprise_id, facture_id),
  CONSTRAINT fk_plein_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_plein_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_plein_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_plein_facture FOREIGN KEY (facture_id)
    REFERENCES factures (id) ON DELETE SET NULL,
  CONSTRAINT fk_plein_depense FOREIGN KEY (depense_id)
    REFERENCES depenses (id) ON DELETE SET NULL,
  CONSTRAINT fk_plein_releve FOREIGN KEY (releve_km_id)
    REFERENCES releves_km (id) ON DELETE SET NULL,
  CONSTRAINT fk_plein_cree_par FOREIGN KEY (cree_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE anomalies (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NOT NULL,
  categorie ENUM('voyant','carrosserie','pneus','mecanique','autre') NOT NULL,
  description VARCHAR(500) NOT NULL,
  gravite ENUM('oui','a_voir_vite','non') NOT NULL DEFAULT 'oui',
  compteur INT UNSIGNED NULL,
  statut ENUM('envoyee','prise_en_charge','reglee') NOT NULL DEFAULT 'envoyee',
  pris_en_charge_par CHAR(36) NULL,
  pris_en_charge_le DATETIME NULL,
  reglee_par CHAR(36) NULL,
  reglee_le DATETIME NULL,
  date_reglement DATE NULL,
  km_reglement INT UNSIGNED NULL,
  note_reglement VARCHAR(500) NULL,
  depense_id CHAR(36) NULL,
  client_id CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_anomalie_client (entreprise_id, client_id),
  KEY idx_anomalie_statut (entreprise_id, statut, cree_le),
  KEY idx_anomalie_vehicule (entreprise_id, vehicule_id, cree_le),
  KEY idx_anomalie_conducteur (entreprise_id, conducteur_id, cree_le),
  CONSTRAINT fk_anomalie_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_vehicule FOREIGN KEY (vehicule_id)
    REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_pec_par FOREIGN KEY (pris_en_charge_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_anomalie_reglee_par FOREIGN KEY (reglee_par)
    REFERENCES utilisateurs (id) ON DELETE SET NULL,
  CONSTRAINT fk_anomalie_depense FOREIGN KEY (depense_id)
    REFERENCES depenses (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE anomalie_photos (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  anomalie_id CHAR(36) NOT NULL,
  nom_affiche VARCHAR(120) NOT NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  chemin_miniature VARCHAR(255) NULL,
  mime VARCHAR(80) NOT NULL,
  taille INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  ordre TINYINT UNSIGNED NOT NULL DEFAULT 1,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_anomalie_photo (entreprise_id, anomalie_id, ordre),
  CONSTRAINT fk_anomalie_photo_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_photo_anomalie FOREIGN KEY (anomalie_id)
    REFERENCES anomalies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE anomalie_messages (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  anomalie_id CHAR(36) NOT NULL,
  auteur_id CHAR(36) NULL,
  message VARCHAR(500) NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_anomalie_message (entreprise_id, anomalie_id, cree_le),
  CONSTRAINT fk_anomalie_message_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_message_anomalie FOREIGN KEY (anomalie_id)
    REFERENCES anomalies (id) ON DELETE CASCADE,
  CONSTRAINT fk_anomalie_message_auteur FOREIGN KEY (auteur_id)
    REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE application_conducteur_reglages (
  entreprise_id CHAR(36) NOT NULL,
  autoriser_km TINYINT(1) NOT NULL DEFAULT 1,
  autoriser_plein TINYINT(1) NOT NULL DEFAULT 1,
  autoriser_facture TINYINT(1) NOT NULL DEFAULT 1,
  autoriser_anomalie TINYINT(1) NOT NULL DEFAULT 1,
  rappel_km_actif TINYINT(1) NOT NULL DEFAULT 1,
  rappel_km_jours TINYINT UNSIGNED NOT NULL DEFAULT 3,
  seuil_ecart_km INT UNSIGNED NOT NULL DEFAULT 1500,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (entreprise_id),
  CONSTRAINT fk_app_cond_reglages_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conducteur_preferences (
  utilisateur_id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  email_rappel_km TINYINT(1) NOT NULL DEFAULT 1,
  email_reponses_anomalies TINYINT(1) NOT NULL DEFAULT 1,
  email_echeances TINYINT(1) NOT NULL DEFAULT 1,
  pwa_installee_le DATETIME NULL,
  mis_a_jour_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (utilisateur_id),
  KEY idx_cond_pref_entreprise (entreprise_id),
  CONSTRAINT fk_cond_pref_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_cond_pref_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rappels_km_envoyes (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  conducteur_id CHAR(36) NOT NULL,
  date_envoi DATE NOT NULL,
  mode ENUM('auto','manuel') NOT NULL DEFAULT 'auto',
  envoye_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rappel_km_jour (entreprise_id, conducteur_id, date_envoi),
  KEY idx_rappel_km_entreprise (entreprise_id, envoye_le),
  CONSTRAINT fk_rappel_km_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_rappel_km_conducteur FOREIGN KEY (conducteur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE rappels_reglages
  ADD COLUMN notif_facture_conducteur TINYINT(1) NOT NULL DEFAULT 1 AFTER adresse_supplementaire,
  ADD COLUMN notif_anomalie TINYINT(1) NOT NULL DEFAULT 1 AFTER notif_facture_conducteur,
  ADD COLUMN notif_km_absent TINYINT(1) NOT NULL DEFAULT 1 AFTER notif_anomalie;

ALTER TABLE factures
  ADD KEY idx_facture_cree_par (entreprise_id, cree_par, cree_le);
