-- Numéros français enregistrés au format international (+33639981234), affichés « 06 39 98 12 34 ».
-- Les numéros étrangers ou incomplets restent tels quels.
UPDATE utilisateurs
SET telephone = CONCAT('+33', RIGHT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(telephone, ' ', ''), '.', ''), '-', ''), '(', ''), ')', ''), _utf8mb4 0xC2A0, ''), 9))
WHERE telephone IS NOT NULL
  AND REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(telephone, ' ', ''), '.', ''), '-', ''), '(', ''), ')', ''), _utf8mb4 0xC2A0, '') REGEXP '^([+]33|0033|0)[1-9][0-9]{8}$';
