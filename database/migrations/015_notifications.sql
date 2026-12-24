-- Prime Fleet — Migration 015 : centre de notifications (une ligne par utilisateur, isolée par entreprise).

CREATE TABLE notifications (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  utilisateur_id CHAR(36) NOT NULL,
  cle VARCHAR(120) NOT NULL,
  type ENUM('echeance','facture','anomalie','releve','km_absent','amende','sinistre') NOT NULL,
  urgent TINYINT(1) NOT NULL DEFAULT 0,
  objet_id CHAR(36) NOT NULL,
  titre VARCHAR(160) NOT NULL,
  texte VARCHAR(400) NULL,
  donnees JSON NULL,
  survenu_le DATETIME NOT NULL,
  lue_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_notification (utilisateur_id, cle),
  KEY idx_notification_liste (entreprise_id, utilisateur_id, survenu_le),
  CONSTRAINT fk_notification_entreprise FOREIGN KEY (entreprise_id)
    REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_notification_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
