// Réglages « Rappels et notifications » et « Types d'échéances » (phase 3), bureau et mobile.

import { getRappels, listTypesEcheance, saveRappels, saveTypeEcheance, testRappel } from '../api.js';
import { categorieInfo } from '../echeances-ui.js';
import { el, formatShortDateTime } from '../format.js';

const HEURES = [];
for (let h = 6; h <= 10; h += 1) {
  HEURES.push(`${String(h).padStart(2, '0')}:00`, `${String(h).padStart(2, '0')}:30`);
}

export function interrupteur(checked, onChange, label) {
  const b = el('button', {
    type: 'button',
    role: 'switch',
    className: `pf-rg-switch${checked ? ' is-on' : ''}`,
    'aria-checked': checked ? 'true' : 'false',
    'aria-label': label,
  });
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(on));
    b.classList.toggle('is-on', on);
    onChange(on);
  });
  return b;
}

const ligne = (titre, sous, droite) => el('div', { className: 'pf-rg-row' }, [
  el('div', { className: 'pf-rg-txt' }, [el('b', { textContent: titre }), sous ? el('span', { textContent: sous }) : null]),
  droite,
]);

export function renderSectionRappels(host, { signal, mobile = false }) {
  const feedback = el('div', { className: 'pf-feedback', role: 'status' });
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));

  getRappels().then((data) => {
    if (signal?.aborted || !host.isConnected) {
      return;
    }
    const r = { ...data.reglages, paliers: [...data.reglages.paliers] };

    const enregistrer = async (patch) => {
      feedback.className = 'pf-feedback';
      feedback.textContent = '';
      try {
        const res = await saveRappels(patch);
        Object.assign(r, res.reglages);
        feedback.className = 'pf-feedback is-ok';
        feedback.textContent = 'Enregistré.';
      } catch (err) {
        feedback.className = 'pf-feedback is-err';
        feedback.textContent = err.message || 'Impossible d’enregistrer.';
      }
    };

    // Délais
    const paliersBox = el('div', { className: 'pf-rg-chips' });
    const majPaliers = () => {
      paliersBox.textContent = '';
      for (const p of [...r.paliers].sort((a, b) => b - a)) {
        paliersBox.appendChild(el('span', { className: 'pf-rg-chip' }, [
          mobile ? `${p}` : `${p} jours avant`,
          el('button', {
            type: 'button',
            'aria-label': `Retirer le rappel ${p} jours avant`,
            textContent: '×',
            onClick: async () => { r.paliers = r.paliers.filter((x) => x !== p); majPaliers(); await enregistrer({ paliers: r.paliers }); },
          }),
        ]));
      }
      const ajout = el('input', { type: 'number', min: '1', max: '365', className: 'pf-rg-add', placeholder: '＋', 'aria-label': 'Ajouter un délai en jours' });
      ajout.addEventListener('keydown', async (ev) => {
        if (ev.key !== 'Enter') {
          return;
        }
        ev.preventDefault();
        const n = Number(ajout.value);
        if (Number.isInteger(n) && n > 0 && n <= 365 && !r.paliers.includes(n) && r.paliers.length < 5) {
          r.paliers = [...r.paliers, n];
          majPaliers();
          await enregistrer({ paliers: r.paliers });
        }
      });
      paliersBox.appendChild(ajout);
    };
    majPaliers();

    const heure = el('select', { className: 'pf-inp', 'aria-label': 'Heure d’envoi' },
      HEURES.map((h) => el('option', { value: h, textContent: h.replace(/^0/, ''), selected: h === r.heureEnvoi })));
    if (!HEURES.includes(r.heureEnvoi)) {
      heure.appendChild(el('option', { value: r.heureEnvoi, textContent: r.heureEnvoi.replace(/^0/, ''), selected: true }));
    }
    heure.addEventListener('change', () => enregistrer({ heure_envoi: heure.value }));

    const adresse = el('input', { type: 'email', className: 'pf-inp', value: r.adresseSupplementaire ?? '', placeholder: 'adresse@entreprise.fr', maxLength: '190', 'aria-label': 'Adresse supplémentaire' });
    adresse.addEventListener('change', () => enregistrer({ adresse_supplementaire: adresse.value.trim() || null }));

    const essaiMsg = el('span', { className: 'pf-rg-sub' });
    const dernier = data.dernierEnvoi
      ? `Dernier rappel envoyé ${formatShortDateTime(data.dernierEnvoi.le)} · ${data.dernierEnvoi.nombre} e-mail${data.dernierEnvoi.nombre > 1 ? 's' : ''}`
      : 'Aucun rappel envoyé pour l’instant';
    const essaiBtn = el('button', {
      type: 'button',
      className: mobile ? 'pf-mcta' : 'pf-btn is-small',
      textContent: mobile ? 'M’envoyer un e-mail d’essai' : 'Envoyer',
      onClick: async () => {
        essaiBtn.disabled = true;
        essaiMsg.textContent = '';
        try {
          const res = await testRappel();
          essaiMsg.textContent = `E-mail d’essai envoyé à ${res.destinataire}.`;
        } catch (err) {
          essaiMsg.textContent = err.message || 'Envoi impossible.';
        } finally {
          essaiBtn.disabled = false;
        }
      },
    });

    host.replaceChildren(
      el('div', { className: 'pf-rg-title', textContent: 'Rappels par e-mail' }),
      el('div', { className: 'pf-rg-group' }, [
        ligne('Prévenir avant chaque échéance', 'Contrôle technique, assurance, entretien, permis…', interrupteur(r.actif, (v) => enregistrer({ actif: v }), 'Rappels par e-mail')),
        ligne('Quand prévenir', null, paliersBox),
        ligne('Heure d’envoi', null, heure),
        ligne('Relancer chaque lundi', 'Tant qu’une échéance dépassée n’est pas régularisée', interrupteur(r.relanceLundi, (v) => enregistrer({ relance_lundi: v }), 'Relance du lundi')),
        ligne('Rappel la veille d’un rendez-vous', 'Quand un rendez-vous a été pris pour l’échéance', interrupteur(r.veilleRdv, (v) => enregistrer({ veille_rdv: v }), 'Rappel la veille')),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Qui reçoit les rappels' }),
      el('div', { className: 'pf-rg-group' }, [
        ligne('Les gestionnaires', (data.gestionnaires ?? []).join(', '), interrupteur(r.destGestionnaires, (v) => enregistrer({ dest_gestionnaires: v }), 'Gestionnaires')),
        ligne('Le conducteur concerné', 'Pour son permis, sa visite médicale et le véhicule qui lui est affecté', interrupteur(r.destConducteur, (v) => enregistrer({ dest_conducteur: v }), 'Conducteur concerné')),
        ligne('Une adresse en plus', null, adresse),
      ]),
      el('div', { className: 'pf-rg-title', textContent: 'Notifications dans l’application' }),
      el('div', { className: 'pf-rg-group' }, [
        ligne('Facture envoyée par un conducteur', 'Apparaît dans vos notifications et dans « Factures à vérifier »', interrupteur(r.notifFactureConducteur !== false, (v) => enregistrer({ notif_facture_conducteur: v }), 'Facture envoyée par un conducteur')),
        ligne('Anomalie signalée', 'Les anomalies « ne peut pas rouler » envoient aussi un e-mail immédiat', interrupteur(r.notifAnomalie !== false, (v) => enregistrer({ notif_anomalie: v }), 'Anomalie signalée')),
        ligne('Kilométrage non saisi depuis 3 jours', 'Alerte quand un conducteur actif n’a pas saisi son compteur', interrupteur(r.notifKmAbsent !== false, (v) => enregistrer({ notif_km_absent: v }), 'Kilométrage non saisi depuis 3 jours')),
      ]),
      el('div', { className: 'pf-rg-group' }, [
        ligne(mobile ? 'M’envoyer un e-mail d’essai' : 'M’envoyer un e-mail d’essai', dernier, mobile ? null : essaiBtn),
      ]),
      mobile ? essaiBtn : null,
      essaiMsg,
      feedback,
    );
  }).catch(() => {
    host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Impossible de charger les réglages. Réessayez.' }));
  });
}

const FREQ_MOIS = [
  { value: '', label: 'Une seule fois' },
  { value: '3', label: 'Tous les 3 mois' },
  { value: '6', label: 'Deux fois par an' },
  { value: '12', label: 'Tous les ans' },
  { value: '24', label: 'Tous les 2 ans' },
  { value: '36', label: 'Tous les 3 ans' },
  { value: '60', label: 'Tous les 5 ans' },
];

export function renderSectionTypes(host, { signal, mobile = false }) {
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));

  const charger = () => listTypesEcheance().then((data) => {
    if (signal?.aborted || !host.isConnected) {
      return;
    }
    const types = data.types ?? [];
    const feedback = el('div', { className: 'pf-feedback', role: 'status' });

    const frequence = (t) => {
      const wrap = el('span', { className: 'pf-rg-freq' });
      if (t.cible === 'conducteur' && t.categorie === 'permis' && t.systeme) {
        wrap.appendChild(el('span', { className: 'pf-rg-sub', textContent: 'Selon le document' }));
        return wrap;
      }
      const options = [...FREQ_MOIS];
      const courant = t.frequenceMois ? String(t.frequenceMois) : '';
      if (!options.some((o) => o.value === courant)) {
        options.push({ value: courant, label: `Tous les ${courant} mois` });
      }
      const select = el('select', { className: 'pf-inp', 'aria-label': `Fréquence · ${t.nom}` },
        options.map((o) => el('option', { value: o.value, textContent: o.label, selected: o.value === courant })));
      select.value = courant;
      select.addEventListener('change', async () => {
        try {
          await saveTypeEcheance({ id: t.id, frequence_mois: select.value === '' ? null : Number(select.value), frequence_km: t.frequenceKm });
          feedback.className = 'pf-feedback is-ok';
          feedback.textContent = 'Enregistré.';
        } catch (err) {
          feedback.className = 'pf-feedback is-err';
          feedback.textContent = err.message || 'Impossible d’enregistrer.';
        }
      });
      wrap.appendChild(select);
      if (t.frequenceKm) {
        wrap.appendChild(el('span', { className: 'pf-rg-sub', textContent: `ou ${new Intl.NumberFormat('fr-FR').format(t.frequenceKm)} km` }));
      }
      return wrap;
    };

    const ligneType = (t) => el('div', { className: 'pf-rg-row' }, [
      el('span', { className: `pf-ec-sq pf-ec-bg-${categorieInfo(t.categorie).css}` }),
      el('div', { className: 'pf-rg-txt' }, [
        el('b', { textContent: t.nom }),
        t.description ? el('span', { textContent: t.description }) : null,
      ]),
      frequence(t),
      interrupteur(t.actif, async (v) => {
        try {
          await saveTypeEcheance({ id: t.id, actif: v, frequence_mois: t.frequenceMois, frequence_km: t.frequenceKm });
        } catch (err) {
          feedback.className = 'pf-feedback is-err';
          feedback.textContent = err.message || 'Impossible d’enregistrer.';
        }
      }, `Activer ${t.nom}`),
    ]);

    const groupe = (titre, liste) => (liste.length ? [
      el('div', { className: 'pf-rg-title', textContent: titre }),
      el('div', { className: 'pf-rg-group' }, liste.map(ligneType)),
    ] : []);

    const nom = el('input', { type: 'text', className: 'pf-inp', maxLength: '60', placeholder: 'Nom du type', 'aria-label': 'Nom du nouveau type' });
    const ajouter = el('div', { className: 'pf-rg-addtype', hidden: true }, [
      nom,
      el('button', {
        type: 'button',
        className: 'pf-btn is-small',
        textContent: 'Ajouter',
        onClick: async () => {
          try {
            await saveTypeEcheance({ nom: nom.value.trim(), cible: 'vehicule', categorie: 'equipements', frequence_mois: 12 });
            await charger();
          } catch (err) {
            feedback.className = 'pf-feedback is-err';
            feedback.textContent = err.message || 'Impossible d’ajouter ce type.';
          }
        },
      }),
    ]);

    host.replaceChildren(
      el('p', { className: 'pf-rg-note', textContent: 'La fréquence sert à proposer la prochaine échéance quand vous en marquez une comme faite. Un type désactivé disparaît du calendrier et des rappels.' }),
      ...groupe('Véhicules', types.filter((t) => t.systeme && t.cible === 'vehicule')),
      ...groupe('Conducteurs', types.filter((t) => t.systeme && t.cible === 'conducteur')),
      ...groupe('Vos types', types.filter((t) => !t.systeme)),
      ajouter,
      el('button', { type: 'button', className: 'pf-rg-addbtn', textContent: '＋ Ajouter un type', onClick: () => { ajouter.hidden = false; nom.focus(); } }),
      feedback,
    );
    void mobile;
  }).catch(() => {
    host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Impossible de charger les types. Réessayez.' }));
  });
  charger();
}
