-- Prime Fleet — Migration 018 : vitesse relevée sur l'avis (« 87 km/h, limite 70 »), affichée dans le dossier d'amende.

ALTER TABLE amendes
  ADD COLUMN vitesse VARCHAR(40) NULL AFTER infraction;
