-- Prime Fleet — Migration 008 : plusieurs fournisseurs d'IA gratuits pour la lecture des factures, avec bascule.
-- Données techniques communes à toute l'installation (pas de cloisonnement par entreprise pour l'état des fournisseurs).

-- État de chaque fournisseur : en pause jusqu'à une date après un quota épuisé, une clé refusée ou une panne.
CREATE TABLE ia_fournisseurs_etat (
  fournisseur VARCHAR(40) NOT NULL,
  pause_jusqu_au DATETIME NULL,
  motif VARCHAR(20) NULL,
  derniere_erreur VARCHAR(255) NULL,
  derniere_reussite DATETIME NULL,
  maj_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (fournisseur)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Journal de chaque essai de lecture : quel fournisseur, quel modèle, quel résultat (jamais le contenu de la facture).
CREATE TABLE ia_lectures_journal (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  facture_id CHAR(36) NULL,
  entreprise_id CHAR(36) NULL,
  fournisseur VARCHAR(40) NOT NULL,
  modele VARCHAR(120) NOT NULL,
  resultat ENUM('lue','vide','quota','cle_refusee','erreur','reponse_invalide') NOT NULL,
  statut_http SMALLINT UNSIGNED NULL,
  duree_ms INT UNSIGNED NOT NULL DEFAULT 0,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ia_journal_facture (facture_id),
  KEY idx_ia_journal_date (cree_le)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fournisseur et modèle qui ont lu chaque facture.
ALTER TABLE factures
  ADD COLUMN lecture_fournisseur VARCHAR(40) NULL AFTER lecture_essais,
  ADD COLUMN lecture_modele VARCHAR(120) NULL AFTER lecture_fournisseur;
