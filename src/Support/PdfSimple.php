<?php
declare(strict_types=1);

namespace PrimeFleet\Support;

/**
 * Générateur PDF minimal (texte, tableau, police Helvetica intégrée) pour l'export des coûts.
 * Aucune dépendance externe : un PDF 1.4 écrit à la main, encodage Windows-1252.
 */
final class PdfSimple
{
    /** @var list<string> */
    private array $pages = [];
    private string $courant = '';
    private float $y = 0.0;
    private const LARGEUR = 595.0;
    private const HAUTEUR = 842.0;
    private const MARGE = 40.0;

    public function __construct(private readonly string $titre)
    {
        $this->nouvellePage();
        $this->texte($titre, 16, true);
        $this->y -= 6;
    }

    private function nouvellePage(): void
    {
        if ($this->courant !== '') {
            $this->pages[] = $this->courant;
        }
        $this->courant = '';
        $this->y = self::HAUTEUR - self::MARGE;
    }

    private static function encoder(string $s): string
    {
        $c = @iconv('UTF-8', 'Windows-1252//TRANSLIT', $s);

        return str_replace(['\\', '(', ')', "\r", "\n"], ['\\\\', '\\(', '\\)', ' ', ' '], $c === false ? $s : $c);
    }

    public function texte(string $t, int $taille = 10, bool $gras = false): void
    {
        if ($this->y < self::MARGE + $taille) {
            $this->nouvellePage();
        }
        $this->courant .= sprintf("BT /%s %d Tf %.1f %.1f Td (%s) Tj ET\n", $gras ? 'F2' : 'F1', $taille, self::MARGE, $this->y, self::encoder($t));
        $this->y -= $taille + 5;
    }

    /**
     * @param list<string> $colonnes
     * @param list<float> $largeurs en points
     * @param list<list<string>> $lignes
     */
    public function tableau(array $colonnes, array $largeurs, array $lignes): void
    {
        $ligne = function (array $cells, bool $gras) use ($largeurs): void {
            if ($this->y < self::MARGE + 12) {
                $this->nouvellePage();
            }
            $x = self::MARGE;
            foreach ($cells as $i => $cell) {
                $max = (int) floor($largeurs[$i] / 4.6);
                $t = mb_strlen($cell) > $max ? mb_substr($cell, 0, max(1, $max - 1)) . '…' : $cell;
                $this->courant .= sprintf("BT /%s 8 Tf %.1f %.1f Td (%s) Tj ET\n", $gras ? 'F2' : 'F1', $x, $this->y, self::encoder($t));
                $x += $largeurs[$i];
            }
            $this->y -= 13;
        };
        $ligne($colonnes, true);
        foreach ($lignes as $l) {
            $ligne($l, false);
        }
    }

    public function rendre(): string
    {
        $pages = $this->pages;
        if ($this->courant !== '') {
            $pages[] = $this->courant;
        }
        $objets = [];
        $objets[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        $kids = [];
        $n = 5;
        $contenus = [];
        foreach ($pages as $contenu) {
            $kids[] = $n . ' 0 R';
            $contenus[$n] = $n + 1;
            $objets[$n] = sprintf('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %d] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents %d 0 R >>', self::LARGEUR, self::HAUTEUR, $n + 1);
            $objets[$n + 1] = "<< /Length " . strlen($contenu) . " >>\nstream\n" . $contenu . "endstream";
            $n += 2;
        }
        $objets[2] = '<< /Type /Pages /Kids [' . implode(' ', $kids) . '] /Count ' . count($kids) . ' >>';
        $objets[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
        $objets[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
        ksort($objets);
        $pdf = "%PDF-1.4\n";
        $offsets = [];
        foreach ($objets as $num => $corps) {
            $offsets[$num] = strlen($pdf);
            $pdf .= $num . " 0 obj\n" . $corps . "\nendobj\n";
        }
        $xref = strlen($pdf);
        $max = max(array_keys($objets));
        $pdf .= "xref\n0 " . ($max + 1) . "\n0000000000 65535 f \n";
        for ($i = 1; $i <= $max; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i] ?? 0);
        }
        $pdf .= "trailer\n<< /Size " . ($max + 1) . " /Root 1 0 R /Info << /Title (" . self::encoder($this->titre) . ") >> >>\nstartxref\n" . $xref . "\n%%EOF";

        return $pdf;
    }
}
