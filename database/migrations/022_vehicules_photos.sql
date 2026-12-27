-- Migration 022 : photos des véhicules (en attente ou rattachées à un véhicule).
CREATE TABLE vehicules_photos (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  vehicule_id CHAR(36) NULL,
  chemin_stockage VARCHAR(255) NOT NULL,
  chemin_miniature VARCHAR(255) NULL,
  mime VARCHAR(40) NOT NULL,
  cree_par CHAR(36) NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_photo_vehicule (vehicule_id),
  KEY idx_photo_entreprise_date (entreprise_id, cree_le),
  CONSTRAINT fk_vehicules_photos_entreprise FOREIGN KEY (entreprise_id) REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_vehicules_photos_vehicule FOREIGN KEY (vehicule_id) REFERENCES vehicules (id) ON DELETE CASCADE,
  CONSTRAINT fk_vehicules_photos_cree_par FOREIGN KEY (cree_par) REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
