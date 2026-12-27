-- ============================================================================
-- Prime Fleet : jeu de données de DÉMONSTRATION (tout est fictif)
-- 5 véhicules, 3 conducteurs, échéances, carburant, coûts, pannes, sinistres, amendes.
--
-- AVANT : créez le compte gestionnaire de démonstration dans l'application
--         et confirmez son adresse e-mail. Ne saisissez aucun véhicule.
-- ENSUITE : remplacez l'adresse ci-dessous par la sienne, puis exécutez TOUT le fichier.
-- Les dates sont calculées à partir du jour d'exécution.
-- Le script ne s'exécute qu'une fois : il s'arrête si l'espace contient déjà un véhicule.
-- ============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET @email = 'demo@votre-domaine.fr';   -- <<< À REMPLACER

START TRANSACTION;

SET @ent = (SELECT u.entreprise_id FROM utilisateurs u
            WHERE u.email = @email AND u.role = 'gestionnaire'
              AND NOT EXISTS (SELECT 1 FROM vehicules v WHERE v.entreprise_id = u.entreprise_id));
SET @gest = (SELECT id FROM utilisateurs WHERE email = @email AND entreprise_id = @ent);

-- Identifiants (format UUID v4 attendu par l'application).
SET @c1 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @c2 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)),
    @c3 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16));
SET @v1 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @v2 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)),
    @v3 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @v4 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)),
    @v5 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16));
SET @s1 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @s2 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16));
SET @m1 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @m2 = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16));

-- ---------------------------------------------------------------- conducteurs
-- Aucun mot de passe n'est écrit ici : « ! » est inutilisable. Dans l'application, ouvrez chaque
-- conducteur et choisissez « Réinitialiser le mot de passe » pour obtenir son mot de passe temporaire.
INSERT INTO utilisateurs (id, entreprise_id, role, prenom, nom, email, telephone, password_hash, doit_changer_mdp, actif) VALUES
 (@c1, @ent, 'conducteur', 'Karim',  'Benali',  'karim.demo@example.com',  '+33612000001', '!', 1, 1),
 (@c2, @ent, 'conducteur', 'Sophie', 'Laurent', 'sophie.demo@example.com', '+33612000002', '!', 1, 1),
 (@c3, @ent, 'conducteur', 'Thomas', 'Moreau',  'thomas.demo@example.com', '+33612000003', '!', 1, 1);

-- ------------------------------------------------------------------ véhicules
INSERT INTO vehicules (id, entreprise_id, marque, modele, version, plaque, departement, categorie, energie, annee, puissance_ch, kilometrage, km_initial, date_km_initial, date_releve_km, statut) VALUES
 (@v1, @ent, 'Renault',  'Master',  'L2H2 2.3 dCi',  'FG-214-KL', '75', 'utilitaire', 'diesel',     2021, 135,  87450, 79300, CURDATE() - INTERVAL 180 DAY, CURDATE() - INTERVAL 2 DAY,  'en_service'),
 (@v2, @ent, 'Peugeot',  'Expert',  'BlueHDi 120',   'GH-562-MN', '92', 'utilitaire', 'diesel',     2022, 120,  54230, 47900, CURDATE() - INTERVAL 180 DAY, CURDATE() - INTERVAL 1 DAY,  'en_service'),
 (@v3, @ent, 'Citroën',  'Berlingo','Taille M',      'EF-903-QR', '93', 'utilitaire', 'diesel',     2020, 100, 112780, 108300, CURDATE() - INTERVAL 180 DAY, CURDATE() - INTERVAL 5 DAY,  'en_atelier'),
 (@v4, @ent, 'Renault',  'Clio',    'TCe 90',        'GT-348-BD', '94', 'voiture',    'essence',    2023,  90,  23110, 19100, CURDATE() - INTERVAL 180 DAY, CURDATE() - INTERVAL 8 DAY,  'en_service'),
 (@v5, @ent, 'Peugeot',  'e-208',   'Electric 136',  'HB-127-ZX', '75', 'voiture',    'electrique', 2024, 136,  11840,  7900, CURDATE() - INTERVAL 180 DAY, CURDATE() - INTERVAL 12 DAY, 'en_service');

INSERT INTO affectations (id, entreprise_id, vehicule_id, conducteur_id, debut, cree_par) VALUES
 (UUID(), @ent, @v1, @c1, CURDATE() - INTERVAL 170 DAY, @gest),
 (UUID(), @ent, @v2, @c2, CURDATE() - INTERVAL 150 DAY, @gest),
 (UUID(), @ent, @v4, @c3, CURDATE() - INTERVAL 90 DAY,  @gest);
UPDATE affectations SET id = CONCAT(SUBSTR(id,1,14),'4',SUBSTR(id,16)) WHERE entreprise_id = @ent;

-- ------------------------------------------------------------- qualifications
INSERT INTO qualifications (id, entreprise_id, conducteur_id, type, date_obtention, date_expiration) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @c1, 'permis_B',        CURDATE() - INTERVAL 9 YEAR,  CURDATE() + INTERVAL 6 YEAR),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @c1, 'visite_medicale', CURDATE() - INTERVAL 23 MONTH, CURDATE() + INTERVAL 21 DAY),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @c2, 'permis_B',        CURDATE() - INTERVAL 6 YEAR,  CURDATE() + INTERVAL 9 YEAR),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @c3, 'permis_B',        CURDATE() - INTERVAL 3 YEAR,  CURDATE() + INTERVAL 12 YEAR);

-- ------------------------------------------------- types d'échéance (si absents)
INSERT INTO types_echeance (id, entreprise_id, code, categorie, nom, description, cible, frequence_mois, frequence_km, systeme, ordre)
SELECT CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, t.code, t.code, t.nom, t.descr, t.cible, t.mois, t.km, 1, t.ordre
FROM (
  SELECT 'controle_technique' AS code, 'Contrôle technique' AS nom, 'Obligatoire, le véhicule ne doit pas circuler sans' AS descr, 'vehicule' AS cible, 24 AS mois, NULL AS km, 1 AS ordre
  UNION ALL SELECT 'assurance', 'Assurance', 'Renouvellement du contrat', 'vehicule', 12, NULL, 2
  UNION ALL SELECT 'entretien', 'Entretien', 'Vidange, révision : selon la date ou le kilométrage', 'vehicule', 12, 30000, 3
  UNION ALL SELECT 'pneus', 'Pneus', 'Montage été et hiver', 'vehicule', 6, NULL, 4
  UNION ALL SELECT 'equipements', 'Équipements', 'Extincteur, trousse de secours, chronotachygraphe', 'vehicule', 12, NULL, 5
  UNION ALL SELECT 'permis', 'Permis et visites', 'Visite médicale, FCO, carte conducteur', 'conducteur', NULL, NULL, 6
) t
WHERE @ent IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM types_echeance x WHERE x.entreprise_id = @ent AND x.nom = t.nom);

SET @tct  = (SELECT id FROM types_echeance WHERE entreprise_id = @ent AND code = 'controle_technique');
SET @tass = (SELECT id FROM types_echeance WHERE entreprise_id = @ent AND code = 'assurance');
SET @tent = (SELECT id FROM types_echeance WHERE entreprise_id = @ent AND code = 'entretien');
SET @tpn  = (SELECT id FROM types_echeance WHERE entreprise_id = @ent AND code = 'pneus');

-- ------------------------------------------------------------------ échéances
INSERT INTO echeances (id, entreprise_id, type_id, cible_type, vehicule_id, mode, date_echeance, km_echeance, repetition_mois, repetition_km, statut, rdv_le, rdv_lieu, fait_le, fait_km, fait_lieu, resultat, cree_par) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tct,  'vehicule', @v3, 'date', CURDATE() - INTERVAL 4 DAY,   NULL,  24, NULL,  'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tct,  'vehicule', @v1, 'date', CURDATE() + INTERVAL 12 DAY,  NULL,  24, NULL,  'rdv_pris', TIMESTAMP(CURDATE() + INTERVAL 7 DAY, '09:00:00'), 'Autovision Saint-Ouen', NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tent, 'vehicule', @v1, 'km',   NULL,                         90000, NULL, 30000, 'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tass, 'vehicule', @v2, 'date', CURDATE() + INTERVAL 26 DAY,  NULL,  12, NULL,  'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tpn,  'vehicule', @v4, 'date', CURDATE() + INTERVAL 45 DAY,  NULL,   6, NULL,  'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tct,  'vehicule', @v4, 'date', CURDATE() + INTERVAL 400 DAY, NULL,  24, NULL,  'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tent, 'vehicule', @v2, 'date', CURDATE() - INTERVAL 60 DAY,  NULL,  12, NULL,  'fait', NULL, NULL, CURDATE() - INTERVAL 63 DAY, 49800, 'Garage des Lilas', NULL, @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @tass, 'vehicule', @v5, 'date', CURDATE() + INTERVAL 150 DAY, NULL,  12, NULL,  'a_faire', NULL, NULL, NULL, NULL, NULL, NULL, @gest);

-- ----------------------------------------------- relevés kilométriques et pleins
DROP TEMPORARY TABLE IF EXISTS demo_pleins;
CREATE TEMPORARY TABLE demo_pleins (
  dep CHAR(36), plein CHAR(36), veh CHAR(36), cond CHAR(36), jours INT, litres DECIMAL(8,2), cents INT, compteur INT, station VARCHAR(120), carbu VARCHAR(10)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO demo_pleins (veh, cond, jours, litres, cents, compteur, station, carbu) VALUES
 (@v1, @c1, 140, 68.40, 11560, 80400, 'TotalEnergies Saint-Denis', 'gazole'),
 (@v1, @c1, 108, 71.20, 12180, 81900, 'Esso Pantin',               'gazole'),
 (@v1, @c1,  76, 66.90, 11240, 83300, 'TotalEnergies Saint-Denis', 'gazole'),
 (@v1, @c1,  44, 70.10, 11890, 84800, 'Leclerc Bobigny',           'gazole'),
 (@v1, @c1,  11, 69.30, 11760, 86500, 'TotalEnergies Saint-Denis', 'gazole'),
 (@v2, @c2, 125, 52.30,  8940, 49100, 'BP Nanterre',               'gazole'),
 (@v2, @c2,  88, 55.80,  9520, 50500, 'BP Nanterre',               'gazole'),
 (@v2, @c2,  51, 50.40,  8560, 51800, 'Intermarché Colombes',      'gazole'),
 (@v2, @c2,  14, 54.60,  9310, 53300, 'BP Nanterre',               'gazole'),
 (@v4, @c3,  70, 34.20,  6190, 20600, 'Carrefour Créteil',         'essence'),
 (@v4, @c3,  23, 36.70,  6640, 22300, 'Carrefour Créteil',         'essence');
UPDATE demo_pleins SET dep = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), plein = CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16));

INSERT INTO depenses (id, entreprise_id, vehicule_id, conducteur_id, categorie, libelle, date_depense, montant_centimes, tva_centimes, fournisseur, km, litres, cree_par)
SELECT dep, @ent, veh, cond, 'carburant', 'Plein', CURDATE() - INTERVAL jours DAY, cents, ROUND(cents / 6), station, compteur, litres, cond FROM demo_pleins;
INSERT INTO pleins (id, entreprise_id, vehicule_id, conducteur_id, carburant, litres, montant_centimes, compteur, station, plein_le, depense_id, cree_par)
SELECT plein, @ent, veh, cond, carbu, litres, cents, compteur, station, NOW() - INTERVAL jours DAY, dep, cond FROM demo_pleins;

-- Relevés : un par plein, puis les derniers relevés.
INSERT INTO releves_km (id, entreprise_id, vehicule_id, conducteur_id, valeur, releve_le, source, statut, cree_par)
SELECT CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, veh, cond, compteur, NOW() - INTERVAL jours DAY, 'plein', 'ok', cond FROM demo_pleins;
INSERT INTO releves_km (id, entreprise_id, vehicule_id, conducteur_id, valeur, releve_le, source, statut, cree_par) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v1, @c1, 87450, NOW() - INTERVAL 2 DAY, 'conducteur', 'ok', @c1),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v2, @c2, 54230, NOW() - INTERVAL 1 DAY, 'conducteur', 'ok', @c2),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v3, NULL, 109800, NOW() - INTERVAL 125 DAY, 'gestionnaire', 'ok', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v3, NULL, 111300, NOW() - INTERVAL 65 DAY, 'gestionnaire', 'ok', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v3, NULL, 112780, NOW() - INTERVAL 5 DAY, 'gestionnaire', 'ok', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v4, @c3, 23110, NOW() - INTERVAL 8 DAY, 'conducteur', 'ok', @c3),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v5, NULL, 9200, NOW() - INTERVAL 120 DAY, 'gestionnaire', 'ok', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v5, NULL, 10500, NOW() - INTERVAL 60 DAY, 'gestionnaire', 'ok', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v5, NULL, 11840, NOW() - INTERVAL 12 DAY, 'gestionnaire', 'ok', @gest);
DROP TEMPORARY TABLE demo_pleins;

UPDATE releves_km r
JOIN (SELECT id, LAG(valeur) OVER (PARTITION BY vehicule_id ORDER BY releve_le) AS avant FROM releves_km WHERE entreprise_id = @ent) x ON x.id = r.id
JOIN vehicules v ON v.id = r.vehicule_id
SET r.valeur_precedente = COALESCE(x.avant, v.km_initial)
WHERE r.entreprise_id = @ent;

-- ------------------------------------------------------- autres dépenses (coûts)
INSERT INTO depenses (id, entreprise_id, vehicule_id, categorie, libelle, date_depense, montant_centimes, tva_centimes, fournisseur, cree_par) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v1, 'assurance',   'Prime annuelle',            CURDATE() - INTERVAL 160 DAY, 128400,    0, 'AXA Entreprises',     @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v2, 'assurance',   'Prime annuelle',            CURDATE() - INTERVAL 155 DAY,  99600,    0, 'AXA Entreprises',     @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v2, 'entretien',   'Révision et vidange',       CURDATE() - INTERVAL 63 DAY,   28740, 4790, 'Garage des Lilas',    @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v1, 'entretien',   'Deux pneus avant',          CURDATE() - INTERVAL 47 DAY,   31200, 5200, 'Norauto Gennevilliers', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v3, 'reparations', 'Remplacement de l''embrayage', CURDATE() - INTERVAL 33 DAY, 94800, 15800, 'Garage des Lilas', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v4, 'autre',       'Lavage et nettoyage',       CURDATE() - INTERVAL 19 DAY,    3500,  583, 'Éléphant Bleu',       @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v5, 'autre',       'Recharge électrique',       CURDATE() - INTERVAL 9 DAY,     1980,  330, 'Izivia',              @gest);

-- --------------------------------------------------------------- pannes signalées
INSERT INTO anomalies (id, entreprise_id, vehicule_id, conducteur_id, categorie, description, gravite, compteur, statut, pris_en_charge_par, pris_en_charge_le, reglee_par, reglee_le, date_reglement, note_reglement, cree_le) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v1, @c1, 'voyant',      'Voyant moteur orange allumé depuis ce matin.',       'a_voir_vite', 87450, 'envoyee',          NULL,  NULL, NULL, NULL, NULL, NULL, NOW() - INTERVAL 1 DAY),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v2, @c2, 'pneus',       'Pneu arrière droit qui perd de la pression.',        'a_voir_vite', 54100, 'prise_en_charge',  @gest, NOW() - INTERVAL 3 DAY, NULL, NULL, NULL, NULL, NOW() - INTERVAL 4 DAY),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @v4, @c3, 'carrosserie', 'Rétroviseur gauche fissuré.',                        'non',         21900, 'reglee',           @gest, NOW() - INTERVAL 39 DAY, @gest, NOW() - INTERVAL 34 DAY, CURDATE() - INTERVAL 34 DAY, 'Rétroviseur remplacé.', NOW() - INTERVAL 40 DAY);

-- ------------------------------------------------------------------- sinistres
INSERT INTO sinistres (id, entreprise_id, vehicule_id, conducteur_id, declare_par, declare_par_role, type, titre, date_sinistre, lieu, autre_vehicule, responsabilite, description, declare_assureur_le, numero_dossier, statut, devis_centimes, cout_reparations_centimes, remboursement_centimes, franchise_centimes, reste_a_charge_centimes, cloture_le) VALUES
 (@s1, @ent, @v2, @c2, @c2, 'conducteur', 'accrochage', 'Aile avant enfoncée en manœuvre', TIMESTAMP(CURDATE() - INTERVAL 17 DAY, '17:40:00'), 'Parking de la ZAC, Nanterre', 1, 'a_determiner', 'Choc à faible vitesse en reculant, constat amiable rempli.', CURDATE() - INTERVAL 15 DAY, 'DEMO-2041', 'chez_assureur', 86000, NULL, NULL, NULL, NULL, NULL),
 (@s2, @ent, @v1, @c1, @gest, 'gestionnaire', 'bris_de_glace', 'Impact sur le pare-brise', TIMESTAMP(CURDATE() - INTERVAL 96 DAY, '08:15:00'), 'A86, Saint-Denis', 0, 'non_responsable', 'Projection de gravillon.', CURDATE() - INTERVAL 95 DAY, 'DEMO-1877', 'clos', 42000, 42000, 42000, 0, 0, CURDATE() - INTERVAL 80 DAY);
INSERT INTO sinistre_etapes (id, entreprise_id, sinistre_id, libelle, date_etape, statut, auteur_id) VALUES
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @s1, 'Sinistre déclaré',            CURDATE() - INTERVAL 17 DAY, 'fait',    @c2),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @s1, 'Déclaration envoyée à l''assureur', CURDATE() - INTERVAL 15 DAY, 'fait', @gest),
 (CONCAT(SUBSTR(UUID(),1,14),'4',SUBSTR(UUID(),16)), @ent, @s1, 'Expertise du véhicule',        CURDATE() + INTERVAL 6 DAY,  'a_faire', @gest);

-- --------------------------------------------------------------------- amendes
INSERT INTO amendes (id, entreprise_id, vehicule_id, conducteur_id, conducteur_propose_id, numero_avis, date_infraction, date_avis, lieu, infraction, montant_forfaitaire_centimes, montant_minore_centimes, montant_majore_centimes, date_limite_minore, date_limite_designation, points, statut, designee_le, designee_par, payee_montant_centimes, payee_le, payee_moyen, cree_par) VALUES
 (@m1, @ent, @v1, NULL, @c1, 'DEMO-000154', TIMESTAMP(CURDATE() - INTERVAL 13 DAY, '11:05:00'), CURDATE() - INTERVAL 8 DAY, 'Boulevard Ney, Paris 18e', 'Excès de vitesse inférieur à 20 km/h', 6800, 4500, 18000, CURDATE() + INTERVAL 7 DAY, CURDATE() + INTERVAL 37 DAY, 1, 'a_designer', NULL, NULL, NULL, NULL, NULL, @gest),
 (@m2, @ent, @v2, @c2, @c2, 'DEMO-000092', TIMESTAMP(CURDATE() - INTERVAL 75 DAY, '15:30:00'), CURDATE() - INTERVAL 70 DAY, 'Avenue de la République, Nanterre', 'Stationnement gênant', 3500, NULL, 7500, NULL, CURDATE() - INTERVAL 25 DAY, 0, 'payee', CURDATE() - INTERVAL 66 DAY, @gest, 3500, CURDATE() - INTERVAL 60 DAY, 'Carte bancaire', @gest);

-- ------------------------------------------------------------ assureur et forfait
INSERT INTO sinistres_amendes_reglages (entreprise_id, assureur_nom, assureur_contrat, assureur_telephone, assureur_email, franchise_centimes)
VALUES (@ent, 'AXA Entreprises', 'DEMO-77120', '+33100000000', 'sinistres@example.com', 30000)
ON DUPLICATE KEY UPDATE assureur_nom = VALUES(assureur_nom), assureur_contrat = VALUES(assureur_contrat), assureur_telephone = VALUES(assureur_telephone), assureur_email = VALUES(assureur_email), franchise_centimes = VALUES(franchise_centimes);

UPDATE entreprises
SET abonnement_statut = 'actif', forfait = 'flotte_30', periodicite = 'annuel', periode_payee_fin = '2030-12-31',
    impaye_depuis = NULL, lecture_seule_le = NULL, suppression_prevue_le = NULL, resiliation_pour = NULL
WHERE id = @ent;

COMMIT;

SELECT IF(@ent IS NULL, 'ÉCHEC : vérifiez l''adresse, ou l''espace a déjà des véhicules', 'Données de démonstration créées') AS resultat;
