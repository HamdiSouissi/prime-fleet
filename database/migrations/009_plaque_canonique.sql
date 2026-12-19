-- Prime Fleet — Migration 009 : forme canonique de la plaque d'immatriculation.
-- AB123CD, AB-123-CD et ab 123 cd désignent la même plaque : l'affichage garde les tirets,
-- la comparaison et l'unicité sur les véhicules actifs portent sur plaque_canonique (majuscules sans espace ni tiret).

ALTER TABLE vehicules
  ADD COLUMN plaque_canonique VARCHAR(15) GENERATED ALWAYS AS (UPPER(REPLACE(REPLACE(TRIM(plaque), '-', ''), ' ', ''))) STORED AFTER plaque,
  DROP INDEX uq_vehicule_entreprise_plaque_active,
  DROP COLUMN plaque_active,
  ADD COLUMN plaque_active VARCHAR(15) GENERATED ALWAYS AS (IF(archive_le IS NULL, UPPER(REPLACE(REPLACE(TRIM(plaque), '-', ''), ' ', '')), NULL)) VIRTUAL AFTER plaque_canonique,
  ADD UNIQUE KEY uq_vehicule_entreprise_plaque_active (entreprise_id, plaque_active),
  ADD KEY idx_vehicule_entreprise_plaque_canonique (entreprise_id, plaque_canonique);
