-- Prime Fleet — Migration 016 : département facultatif affiché sur la plaque d'immatriculation.
-- Valeurs : 01 à 95 (dont 2A et 2B), 971 à 976. Jamais déduit du numéro de plaque.

ALTER TABLE vehicules
  ADD COLUMN departement VARCHAR(3) NULL AFTER pays_plaque;
