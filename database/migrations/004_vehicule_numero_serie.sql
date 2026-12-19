-- Prime Fleet — Migration 004 : numéro de série (VIN) facultatif sur les véhicules.
-- InnoDB, utf8mb4_unicode_ci.

ALTER TABLE vehicules
  ADD COLUMN numero_serie VARCHAR(40) NULL AFTER version;
