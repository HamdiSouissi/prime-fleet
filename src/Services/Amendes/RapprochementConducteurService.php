<?php
declare(strict_types=1);

namespace PrimeFleet\Services\Amendes;

/**
 * Retrouve le ou les conducteurs candidats pour un véhicule à une date et heure données,
 * à partir des affectations, des relevés de kilométrage et des pleins de ce jour-là.
 * Ne désigne jamais automatiquement : propose uniquement au gestionnaire.
 */
final class RapprochementConducteurService
{
    public function __construct(
        private readonly \PDO $pdo,
        private readonly string $entrepriseId
    ) {
    }

    /**
     * @return array{
     *   mode: 'unique'|'multiple'|'aucun',
     *   propose: ?array<string, mixed>,
     *   candidats: list<array<string, mixed>>
     * }
     */
    public function proposer(string $vehiculeId, string $dateHeure): array
    {
        try {
            $dt = new \DateTimeImmutable($dateHeure);
        } catch (\Throwable) {
            return ['mode' => 'aucun', 'propose' => null, 'candidats' => []];
        }

        $jour = $dt->format('Y-m-d');
        $debutJour = $jour . ' 00:00:00';
        $finJour = $jour . ' 23:59:59';
        $cible = $dt->format('Y-m-d H:i:s');

        /** @var array<string, array<string, mixed>> $map */
        $map = [];

        // 1. Affectations du véhicule couvrant ce jour-là.
        $stAff = $this->pdo->prepare(
            'SELECT a.conducteur_id, a.debut, a.fin, u.prenom, u.nom
             FROM affectations a
             INNER JOIN utilisateurs u ON u.id = a.conducteur_id AND u.entreprise_id = a.entreprise_id
             WHERE a.entreprise_id = ? AND a.vehicule_id = ?
               AND a.debut <= ?
               AND (a.fin IS NULL OR a.fin >= ?)
             ORDER BY a.debut ASC'
        );
        $stAff->execute([$this->entrepriseId, $vehiculeId, $finJour, $debutJour]);
        foreach ($stAff->fetchAll(\PDO::FETCH_ASSOC) as $r) {
            $cid = (string) $r['conducteur_id'];
            $debut = (string) $r['debut'];
            $fin = $r['fin'] !== null ? (string) $r['fin'] : null;
            $contientHeure = ($debut <= $cible) && ($fin === null || $fin >= $cible);

            $creneau = $this->formaterCreneau($debut, $fin, $jour);
            $this->ajouterIndice($map, $cid, (string) $r['prenom'], (string) $r['nom'], [
                'source' => 'affectation',
                'contientHeure' => $contientHeure,
                'creneau' => $creneau,
                'raison' => $creneau !== '' ? $creneau . ' · d’après l’affectation' : 'd’après l’affectation',
                'score' => $contientHeure ? 100 : 60,
            ]);
        }

        // 2. Relevés de kilométrage de ce jour-là.
        $stKm = $this->pdo->prepare(
            'SELECT r.conducteur_id, r.releve_le, u.prenom, u.nom
             FROM releves_km r
             INNER JOIN utilisateurs u ON u.id = r.conducteur_id AND u.entreprise_id = r.entreprise_id
             WHERE r.entreprise_id = ? AND r.vehicule_id = ?
               AND r.conducteur_id IS NOT NULL
               AND r.releve_le BETWEEN ? AND ?
             ORDER BY r.releve_le ASC'
        );
        $stKm->execute([$this->entrepriseId, $vehiculeId, $debutJour, $finJour]);
        foreach ($stKm->fetchAll(\PDO::FETCH_ASSOC) as $r) {
            $cid = (string) $r['conducteur_id'];
            $heure = substr((string) $r['releve_le'], 11, 5);
            $this->ajouterIndice($map, $cid, (string) $r['prenom'], (string) $r['nom'], [
                'source' => 'kilometrage',
                'contientHeure' => false,
                'creneau' => '',
                'raison' => 'saisie de kilométrage à ' . $heure,
                'score' => 30,
            ]);
        }

        // 3. Pleins de ce jour-là.
        $stPlein = $this->pdo->prepare(
            'SELECT p.conducteur_id, p.plein_le, u.prenom, u.nom
             FROM pleins p
             INNER JOIN utilisateurs u ON u.id = p.conducteur_id AND u.entreprise_id = p.entreprise_id
             WHERE p.entreprise_id = ? AND p.vehicule_id = ?
               AND p.conducteur_id IS NOT NULL
               AND p.plein_le BETWEEN ? AND ?
             ORDER BY p.plein_le ASC'
        );
        $stPlein->execute([$this->entrepriseId, $vehiculeId, $debutJour, $finJour]);
        foreach ($stPlein->fetchAll(\PDO::FETCH_ASSOC) as $r) {
            $cid = (string) $r['conducteur_id'];
            $heure = substr((string) $r['plein_le'], 11, 5);
            $this->ajouterIndice($map, $cid, (string) $r['prenom'], (string) $r['nom'], [
                'source' => 'plein',
                'contientHeure' => false,
                'creneau' => '',
                'raison' => 'plein saisi à ' . $heure,
                'score' => 25,
            ]);
        }

        if ($map === []) {
            return ['mode' => 'aucun', 'propose' => null, 'candidats' => []];
        }

        $candidats = [];
        foreach ($map as $entry) {
            $raisons = array_values(array_unique(array_filter($entry['raisons'])));
            $candidats[] = [
                'conducteurId' => $entry['conducteurId'],
                'prenom' => $entry['prenom'],
                'nom' => $entry['nom'],
                'creneau' => $entry['creneau'],
                'raison' => implode(' · ', $raisons),
                'contientHeure' => $entry['contientHeure'],
                'score' => $entry['score'],
            ];
        }

        usort($candidats, static function (array $a, array $b): int {
            if ($b['score'] !== $a['score']) {
                return $b['score'] <=> $a['score'];
            }

            return strcmp((string) $a['prenom'], (string) $b['prenom']);
        });

        if (count($candidats) === 1) {
            return [
                'mode' => 'unique',
                'propose' => $candidats[0],
                'candidats' => $candidats,
            ];
        }

        // Plusieurs candidats : on propose celui dont le créneau contient l'heure si unique, sinon le meilleur score si nettement devant.
        $contenant = array_values(array_filter($candidats, static fn (array $c): bool => (bool) $c['contientHeure']));
        $propose = count($contenant) === 1 ? $contenant[0] : null;

        return [
            'mode' => 'multiple',
            'propose' => $propose,
            'candidats' => $candidats,
        ];
    }

    /**
     * @param array<string, array<string, mixed>> $map
     * @param array<string, mixed> $indice
     */
    private function ajouterIndice(array &$map, string $cid, string $prenom, string $nom, array $indice): void
    {
        if (!isset($map[$cid])) {
            $map[$cid] = [
                'conducteurId' => $cid,
                'prenom' => $prenom,
                'nom' => $nom,
                'creneau' => '',
                'raisons' => [],
                'contientHeure' => false,
                'score' => 0,
            ];
        }
        $map[$cid]['score'] += (int) $indice['score'];
        if (!empty($indice['contientHeure'])) {
            $map[$cid]['contientHeure'] = true;
        }
        if ($map[$cid]['creneau'] === '' && !empty($indice['creneau'])) {
            $map[$cid]['creneau'] = (string) $indice['creneau'];
        }
        $map[$cid]['raisons'][] = (string) $indice['raison'];
    }

    private function formaterCreneau(string $debut, ?string $fin, string $jour): string
    {
        $debutJour = (substr($debut, 0, 10) === $jour && strlen($debut) >= 16) ? substr($debut, 11, 5) : null;
        $finJour = ($fin !== null && substr($fin, 0, 10) === $jour && strlen($fin) >= 16) ? substr($fin, 11, 5) : null;

        if ($debutJour !== null && $finJour !== null) {
            return sprintf('De %s à %s', $debutJour, $finJour);
        }
        if ($debutJour !== null) {
            return sprintf('À partir de %s', $debutJour);
        }
        if ($finJour !== null) {
            return sprintf('Jusqu’à %s', $finJour);
        }

        return 'Affecté toute la journée';
    }
}
