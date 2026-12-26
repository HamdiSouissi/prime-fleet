-- Prime Fleet — Migration 021 : confirmation de l'adresse e-mail à l'inscription (lien valable une heure).
-- Une ligne par compte inscrit librement ; les comptes sans ligne sont considérés confirmés.

CREATE TABLE confirmations_email (
  utilisateur_id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  jeton_hash CHAR(64) NOT NULL,
  expire_le DATETIME NOT NULL,
  confirme_le DATETIME NULL,
  envois TINYINT UNSIGNED NOT NULL DEFAULT 1,
  envoye_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (utilisateur_id),
  UNIQUE KEY uq_confirmation_jeton (jeton_hash),
  CONSTRAINT fk_confirmation_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_confirmation_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
