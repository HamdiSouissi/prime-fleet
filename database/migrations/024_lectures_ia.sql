-- Compte les photos lues par l'IA, par compte et par jour. Ni image, ni réponse de l'IA.
CREATE TABLE lectures_ia (
  id CHAR(36) NOT NULL,
  entreprise_id CHAR(36) NOT NULL,
  utilisateur_id CHAR(36) NULL,
  type_lecture ENUM('compteur','anomalie','document','facture','avis','vehicule') NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_lectures_compte (entreprise_id, utilisateur_id, cree_le),
  KEY idx_lectures_date (cree_le),
  CONSTRAINT fk_lecture_entreprise FOREIGN KEY (entreprise_id) REFERENCES entreprises (id) ON DELETE CASCADE,
  CONSTRAINT fk_lecture_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE anomalies ADD COLUMN conseil_code VARCHAR(30) NULL AFTER gravite;
