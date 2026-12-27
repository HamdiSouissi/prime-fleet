-- Migration 023 : date de lecture par l'IA (une seule lecture par photo, compte la limite de 24 heures).
ALTER TABLE vehicules_photos ADD COLUMN lue_le DATETIME NULL AFTER cree_le;
