-- Prime Fleet — Migration 014 : demandes de nouveau mot de passe (lien valable une heure, un seul usage).
-- Seule l'empreinte SHA-256 du jeton est conservée.

CREATE TABLE demandes_mot_de_passe (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  utilisateur_id CHAR(36) NOT NULL,
  jeton_hash CHAR(64) NOT NULL,
  expire_le DATETIME NOT NULL,
  utilise_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_demande_mdp_jeton (jeton_hash),
  KEY idx_demande_mdp_utilisateur (utilisateur_id, cree_le),
  KEY idx_demande_mdp_expiration (expire_le),
  CONSTRAINT fk_demande_mdp_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT fk_demande_mdp_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
