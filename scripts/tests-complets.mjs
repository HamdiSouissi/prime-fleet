// Passe complète des tests Prime Fleet : toutes les suites PHP (tests/*Test.php)
// puis toutes les suites JS (tests/*.test.mjs).
// Résumé écrit dans tests/output/tests-complets.txt.
//
// Usage : node scripts/tests-complets.mjs [--php] [--js] [--delai=180] [nom-de-suite…]

import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TESTS = join(RACINE, 'tests');
const SORTIE = join(TESTS, 'output');
const CONFIG_TEST = join(TESTS, 'support', 'config-test.php');
const WINDOWS = process.platform === 'win32';
const JS_PORT = 8110;

const args = process.argv.slice(2);
const delaiS = Number(args.find((a) => a.startsWith('--delai='))?.split('=')[1] ?? 180);
const seulementPhp = args.includes('--php');
const seulementJs = args.includes('--js');
const filtres = args.filter((a) => !a.startsWith('--'));
const retenue = (nom) => filtres.length === 0 || filtres.some((f) => nom.includes(f));

const suitesPhp = seulementJs ? [] : readdirSync(TESTS).filter((f) => /Test\.php$/.test(f) && retenue(f)).sort();
const suitesJs = seulementPhp ? [] : readdirSync(TESTS).filter((f) => /\.test\.mjs$/.test(f) && retenue(f)).sort();

function tuer(enfant) {
  if (!enfant || enfant.exitCode !== null || enfant.killed) return;
  if (WINDOWS) {
    spawn('taskkill', ['/pid', String(enfant.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try { process.kill(-enfant.pid, 'SIGKILL'); } catch { enfant.kill('SIGKILL'); }
  }
}

function lancer(commande, params, env = {}) {
  return new Promise((res) => {
    const debut = Date.now();
    let texte = '';
    const enfant = spawn(commande, params, {
      cwd: RACINE,
      env: { ...process.env, ...env },
      detached: !WINDOWS,
      windowsHide: true,
    });
    enfant.stdout.on('data', (d) => { texte += d; });
    enfant.stderr.on('data', (d) => { texte += d; });
    let bloquee = false;
    const minuteur = setTimeout(() => { bloquee = true; tuer(enfant); }, delaiS * 1000);
    enfant.on('close', (code) => {
      clearTimeout(minuteur);
      res({ code, bloquee, texte, duree: ((Date.now() - debut) / 1000).toFixed(1) });
    });
    enfant.on('error', (e) => {
      clearTimeout(minuteur);
      res({ code: -1, bloquee: false, texte: String(e), duree: '0.0' });
    });
  });
}

function bilan(texte) {
  const lignes = texte.trim().split(/\r?\n/).filter(Boolean);
  const resume = lignes.findLast((l) => /assertions réussies|pass \d+|fail \d+/.test(l));
  return (resume ?? lignes.at(-1) ?? '').slice(0, 140);
}

async function main() {
  mkdirSync(SORTIE, { recursive: true });

  // Préparation de la base prime_fleet_test (idempotente).
  const prep = await lancer('php', [join('scripts', 'migrate.php'), '--name=prime_fleet_test'], {
    PRIME_FLEET_CONFIG: CONFIG_TEST,
  });
  if (prep.code !== 0) {
    console.error('Échec migration prime_fleet_test :', prep.texte);
    process.exit(1);
  }

  const resultats = [];
  const noter = (type, nom, r) => {
    const etat = r.bloquee ? 'BLOQUÉE' : r.code === 0 ? 'OK' : 'ÉCHEC';
    const ligne = `${etat.padEnd(8)} ${type} ${nom.padEnd(24)} (${r.duree} s) — ${r.bloquee ? `arrêtée après ${delaiS} s` : bilan(r.texte)}`;
    console.log(ligne);
    resultats.push({ etat, type, nom, duree: r.duree, ligne });
    writeFileSync(join(SORTIE, `tests-complets-${nom}.log`), r.texte, 'utf8');
  };

  for (const f of suitesPhp) {
    noter('PHP', f, await lancer('php', [join('tests', f)], { PRIME_FLEET_CONFIG: CONFIG_TEST }));
  }

  if (suitesJs.length > 0) {
    const serveur = spawn('php', [
      '-d', 'upload_max_filesize=12M',
      '-d', 'post_max_size=14M',
      '-S', `127.0.0.1:${JS_PORT}`,
      '-t', 'public',
    ], {
      cwd: RACINE,
      env: { ...process.env, PRIME_FLEET_CONFIG: CONFIG_TEST },
      stdio: 'ignore',
      detached: !WINDOWS,
      windowsHide: true,
    });
    await new Promise((r) => setTimeout(r, 1200));
    try {
      for (const f of suitesJs) {
        noter('JS ', f, await lancer(process.execPath, ['--test', join('tests', f)], {
          PF_APP_URL: `http://127.0.0.1:${JS_PORT}/`,
        }));
      }
    } finally {
      tuer(serveur);
    }
  }

  const okCount = resultats.filter((r) => r.etat === 'OK').length;
  const failCount = resultats.length - okCount;
  const resumeFinal = [
    `Prime Fleet — Passe complète des tests (${new Date().toISOString()})`,
    ...resultats.map((r) => r.ligne),
    '',
    `Total : ${okCount}/${resultats.length} suite(s) OK, ${failCount} en échec ou bloquée(s).`,
  ].join('\n') + '\n';

  writeFileSync(join(SORTIE, 'tests-complets.txt'), resumeFinal, 'utf8');
  console.log(`\n${resumeFinal.split('\n').at(-2)}`);
  process.exit(failCount === 0 ? 0 : 1);
}

main();
