-- Prime Fleet — Migration 013 : application 100 % française (retrait de l'italien ajouté par la migration 012).

-- Véhicules des entreprises déclarées en Italie : le pays de la plaque venait du pays de l'entreprise.
UPDATE vehicules v
JOIN entreprises e ON e.id = v.entreprise_id
SET v.pays_plaque = 'FR'
WHERE e.pays = 'IT' AND v.pays_plaque = 'IT';

-- Plaques au format « AA 123 AA » : retour au format français « AA-123-AA ».
UPDATE vehicules
SET plaque = REPLACE(plaque, ' ', '-')
WHERE plaque REGEXP '^[A-Z]{2} [0-9]{3} [A-Z]{2}$';

UPDATE entreprises SET fuseau = 'Europe/Paris' WHERE fuseau = 'Europe/Rome';
UPDATE entreprises SET pays = 'FR', langue = 'fr' WHERE pays <> 'FR' OR langue <> 'fr';

ALTER TABLE entreprises DROP COLUMN codice_fiscale;
ALTER TABLE utilisateurs DROP COLUMN langue;
