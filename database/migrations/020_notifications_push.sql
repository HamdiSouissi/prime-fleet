-- Prime Fleet — Migration 020 : appareils abonnés aux notifications (Web Push), un par navigateur installé.

CREATE TABLE push_abonnements (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  utilisateur_id CHAR(36) NOT NULL,
  adresse VARCHAR(1000) NOT NULL,
  adresse_sha256 CHAR(64) NOT NULL,
  cle_p256dh VARCHAR(120) NOT NULL,
  cle_auth VARCHAR(60) NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_push_adresse (adresse_sha256),
  KEY idx_push_utilisateur (entreprise_id, utilisateur_id),
  CONSTRAINT fk_push_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_push_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
