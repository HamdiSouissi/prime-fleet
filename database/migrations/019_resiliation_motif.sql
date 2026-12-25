-- Motif de résiliation, facultatif (écran 164) : trop_cher, pas_assez_utilise, fonction_manquante ou autre.
ALTER TABLE entreprises
  ADD COLUMN resiliation_motif VARCHAR(40) NULL AFTER resiliation_pour;
