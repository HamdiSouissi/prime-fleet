-- Répare les types d'échéances créés par la migration 005 avec des identifiants UUID v1 (MariaDB UUID()) :
-- l'API les refusait (« Le type d'échéance est invalide »). Chaque identifiant devient un UUID v4 (même valeur
-- partout où il est référencé). Sans effet sur une base dont les identifiants sont déjà au bon format.

SET @fk_precedent = @@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS = 0;

UPDATE echeances
SET type_id = CONCAT(SUBSTR(type_id, 1, 14), '4', SUBSTR(type_id, 16))
WHERE type_id NOT REGEXP '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';

UPDATE types_echeance
SET id = CONCAT(SUBSTR(id, 1, 14), '4', SUBSTR(id, 16))
WHERE id NOT REGEXP '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';

SET FOREIGN_KEY_CHECKS = @fk_precedent;
