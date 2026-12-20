// Phase 6 — Mobile gestionnaire : Amendes et sinistres (AM1 à AM7 + écran mobile « Amende »).

import {
  addEtapeSinistre,
  cloreSinistre,
  createAmende,
  declarerSinistreAssureur,
  designerAmende,
  getAmende,
  getSinistre,
  listAmendes,
  listSinistres,
  listVehicules,
  payerAmende,
  preparerDesignation,
  uploadAmende,
} from '../api.js';
import { el, initiales } from '../format.js';
import { iconChevronLeft, iconDocument, iconPlus } from '../icons.js';
import { interrupteur } from './reglages-echeances.js';
import { formatDateCourte, formatDateHeure, formatEuros, statutAmendeInfo, statutSinistreInfo } from './sinistres.js';

export function renderSinistresMobile(container, ctx) {
  const { signal, navigate } = ctx;
  let onglet = 'amendes'; // amendes | sinistres
  let statutAmende = 'a_designer';
  let statutSinistre = 'en_cours';
  let vue = 'liste'; // liste | amende | sinistre | nouvelle_amende | designer | payer
  let courant = null;
  let preUpload = null;
  let amendesData = { amendes: [], compteurs: {}, totauxAnnee: { nb: 0 } };
  let sinistresData = { sinistres: [], compteurs: {}, totauxAnnee: { nb: 0 } };
  let vehicules = [];

  const notifierMaj = () => window.dispatchEvent(new CustomEvent('pf:sinistres-changed'));

  async function charger() {
    container.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Chargement…' }));
    try {
      const [aRes, sRes, vRes] = await Promise.all([
        listAmendes(),
        listSinistres(),
        listVehicules().catch(() => ({ vehicules: [] })),
      ]);
      if (signal?.aborted || !container.isConnected) return;
      amendesData = aRes;
      sinistresData = sRes;
      vehicules = vRes.vehicules || [];
      render();
    } catch (err) {
      container.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de charger.' }));
    }
  }

  function render() {
    if (vue === 'amende' && courant) { renderDetailAmendeMobile(courant); return; }
    if (vue === 'sinistre' && courant) { renderDetailSinistreMobile(courant); return; }
    if (vue === 'nouvelle_amende') { renderNouvelleAmendeMobile(); return; }
    if (vue === 'designer' && courant) { renderDesignerMobile(courant); return; }
    if (vue === 'payer' && courant) { renderPayerMobile(courant); return; }
    renderListeMobile();
  }

  // ------------------------------------------------------------------ AM1 : Liste
  function renderListeMobile() {
    const inpPhoto = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf', capture: 'environment', hidden: true });
    inpPhoto.addEventListener('change', async () => {
      const f = inpPhoto.files?.[0];
      if (!f) return;
      try {
        const fd = new FormData();
        fd.append('fichier', f);
        preUpload = await uploadAmende(fd);
        vue = 'nouvelle_amende';
        render();
      } catch {
        preUpload = null;
        vue = 'nouvelle_amende';
        render();
      }
    });

    const header = el('header', { className: 'pf-mh' }, [
      el('div', {}, [
        el('h2', { textContent: 'Amendes et sinistres' }),
        el('span', { textContent: `Cette année : ${amendesData.totauxAnnee?.nb ?? 0} amende${(amendesData.totauxAnnee?.nb ?? 0) > 1 ? 's' : ''}, ${sinistresData.totauxAnnee?.nb ?? 0} sinistre${(sinistresData.totauxAnnee?.nb ?? 0) > 1 ? 's' : ''}` }),
      ]),
      el('button', {
        type: 'button',
        className: 'pf-rb is-dark',
        'aria-label': 'Ajouter',
        onClick: () => inpPhoto.click(),
      }, [iconPlus()]),
      inpPhoto,
    ]);

    const segs = el('div', { className: 'pf-segs' }, [
      el('button', { type: 'button', className: `pf-seg-btn${onglet === 'amendes' ? ' is-on' : ''}`, textContent: 'Amendes', onClick: () => { onglet = 'amendes'; render(); } }),
      el('button', { type: 'button', className: `pf-seg-btn${onglet === 'sinistres' ? ' is-on' : ''}`, textContent: 'Sinistres', onClick: () => { onglet = 'sinistres'; render(); } }),
    ]);

    const chips = el('div', { className: 'pf-c5-chips' });
    const listWrap = el('div', { className: 'pf-mgrp' });

    if (onglet === 'amendes') {
      const ca = amendesData.compteurs || {};
      const filtres = [
        ['a_designer', `À désigner${ca.a_designer ? ` · ${ca.a_designer}` : ''}`],
        ['designee', 'Désignées'],
        ['payee', 'Payées'],
        ['contestee', 'Contestées'],
      ];
      chips.append(...filtres.map(([k, l]) => el('button', {
        type: 'button',
        className: `pf-c5-chip${statutAmende === k ? ' is-on' : ''}`,
        textContent: l,
        onClick: () => { statutAmende = k; render(); },
      })));

      const items = (amendesData.amendes || []).filter((a) => a.statut === statutAmende);
      if (items.length === 0) {
        listWrap.appendChild(el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mut2', textContent: 'Aucune amende dans cette catégorie.' })]));
      } else {
        for (const a of items) {
          const cond = a.conducteur
            ? `${a.conducteur.prenom} ${a.conducteur.nom.slice(0, 1)}.`
            : (a.conducteurPropose ? `${a.conducteurPropose.prenom} ${a.conducteurPropose.nom.slice(0, 1)}.` : 'à choisir');
          const dateAff = a.dateLimiteDesignation ? formatDateCourte(a.dateLimiteDesignation) : formatDateCourte(a.dateInfraction);
          listWrap.appendChild(el('button', {
            type: 'button',
            className: 'pf-mrow',
            onClick: async () => {
              const d = await getAmende(a.id);
              courant = d;
              vue = 'amende';
              render();
            },
          }, [
            el('span', { className: 'pf-sa-mico', 'aria-hidden': 'true' }, [iconDocument()]),
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: `${a.infraction} · ${formatEuros(a.montantForfaitaireCentimes)}` }),
              el('span', { className: 'pf-mrow-sub', textContent: `${a.vehicule ? `${a.vehicule.marque} ${a.vehicule.modele}` : 'Véhicule'} · ${cond}` }),
            ]),
            el('span', {
              className: `pf-c5-pill ${a.statut === 'a_designer' ? 'is-r' : 'is-n'}`,
              textContent: dateAff,
            }),
          ]));
        }
      }
    } else {
      const cs = sinistresData.compteurs || {};
      const filtres = [
        ['en_cours', `En cours${cs.en_cours ? ` · ${cs.en_cours}` : ''}`],
        ['clos', 'Clos'],
      ];
      chips.append(...filtres.map(([k, l]) => el('button', {
        type: 'button',
        className: `pf-c5-chip${statutSinistre === k ? ' is-on' : ''}`,
        textContent: l,
        onClick: () => { statutSinistre = k; render(); },
      })));

      const items = (sinistresData.sinistres || []).filter((s) => (statutSinistre === 'clos' ? s.statut === 'clos' : s.statut !== 'clos'));
      if (items.length === 0) {
        listWrap.appendChild(el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mut2', textContent: 'Aucun sinistre.' })]));
      } else {
        for (const s of items) {
          const st = statutSinistreInfo(s.statut);
          listWrap.appendChild(el('button', {
            type: 'button',
            className: 'pf-mrow',
            onClick: async () => {
              const d = await getSinistre(s.id);
              courant = d;
              vue = 'sinistre';
              render();
            },
          }, [
            el('span', { className: 'pf-mrow-body' }, [
              el('b', { textContent: s.titre }),
              el('span', { className: 'pf-mrow-sub', textContent: `${s.vehicule.marque} ${s.vehicule.modele} · ${formatDateCourte(s.dateSinistre)}` }),
            ]),
            el('span', { className: `pf-pill ${st.cls}`, textContent: st.label }),
          ]));
        }
      }
    }

    container.replaceChildren(
      header,
      segs,
      chips,
      listWrap,
      onglet === 'amendes' && statutAmende === 'a_designer'
        ? el('p', { className: 'pf-sa-small', textContent: 'La date est la fin du délai de 45 jours pour désigner.' })
        : null,
    );
  }

  // ------------------------------------------------------------------ AM2 : Avis lu mobile
  function renderNouvelleAmendeMobile() {
    const l = preUpload?.lecture || {};
    const fb = el('div', { className: 'pf-feedback' });
    const inpNum = el('input', { className: 'pf-inp', type: 'text', required: true, value: l.numeroAvis || '', placeholder: '2026 1234 5678' });
    const inpInf = el('input', { className: 'pf-inp', type: 'text', required: true, value: l.infraction || '', placeholder: 'Excès de vitesse' });
    const inpDate = el('input', { className: 'pf-inp', type: 'datetime-local', required: true, value: l.dateInfraction ? l.dateInfraction.slice(0, 16).replace(' ', 'T') : new Date().toISOString().slice(0, 16) });
    const inpMontant = el('input', { className: 'pf-inp', type: 'number', step: '0.01', required: true, value: l.montantForfaitaireCentimes != null ? String(l.montantForfaitaireCentimes / 100) : '' });
    const inpPoints = el('input', { className: 'pf-inp', type: 'number', min: '0', max: '12', value: l.points != null ? String(l.points) : '0' });
    const selVeh = el('select', { className: 'pf-inp' }, [
      el('option', { value: '', textContent: 'Choisir un véhicule…' }),
      ...vehicules.map((v) => el('option', { value: v.id, textContent: `${v.marque} ${v.modele} · ${v.plaque}`, selected: preUpload?.vehicule?.id === v.id })),
    ]);

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        try {
          await createAmende({
            numero_avis: inpNum.value.trim(),
            infraction: inpInf.value.trim(),
            date_infraction: inpDate.value,
            date_avis: l.dateAvis || inpDate.value.slice(0, 10),
            lieu: l.lieu || null,
            montant_forfaitaire_centimes: Math.round(Number(inpMontant.value || 0) * 100),
            montant_minore_centimes: l.montantMinoreCentimes ?? null,
            montant_majore_centimes: l.montantMajoreCentimes ?? null,
            points: Number(inpPoints.value || 0),
            vehicule_id: selVeh.value || null,
            plaque_lue: l.plaque || null,
            lue_automatiquement: Boolean(preUpload?.lueAutomatiquement),
            avis_nom: preUpload?.fichier?.nom || null,
            avis_chemin: preUpload?.fichier?.chemin || null,
            avis_miniature: preUpload?.fichier?.miniature || null,
            avis_mime: preUpload?.fichier?.mime || null,
            avis_taille: preUpload?.fichier?.taille || null,
            avis_sha256: preUpload?.fichier?.sha256 || null,
          });
          vue = 'liste';
          notifierMaj();
          charger();
        } catch (err) {
          fb.className = 'pf-feedback is-err';
          fb.textContent = err.message || 'Impossible d’enregistrer.';
        }
      },
    }, [
      preUpload?.lueAutomatiquement ? el('div', { className: 'pf-sa-ai-badge', textContent: 'Avis lu automatiquement' }) : null,
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'N° de l’avis' }), inpNum]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Infraction' }), inpInf]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date' }), inpDate]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Montant (€)' }), inpMontant]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Points' }), inpPoints]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Véhicule' }), selVeh]),
      preUpload?.rapprochement?.propose ? el('div', { className: 'pf-sa-who' }, [
        el('span', { className: 'pf-av', textContent: initiales(preUpload.rapprochement.propose.prenom, preUpload.rapprochement.propose.nom) }),
        el('div', {}, [
          el('b', { textContent: `${preUpload.rapprochement.propose.prenom} ${preUpload.rapprochement.propose.nom.slice(0, 1)}. conduisait` }),
          el('span', { textContent: preUpload.rapprochement.propose.raison }),
        ]),
      ]) : null,
      fb,
      el('button', { type: 'submit', className: 'pf-mcta is-primary', textContent: 'Enregistrer' }),
    ]);

    container.replaceChildren(
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: () => { vue = 'liste'; render(); } }, [iconChevronLeft(), 'Annuler']),
        el('b', { textContent: 'Nouvelle amende' }),
      ]),
      form,
    );
  }

  // ------------------------------------------------------------------ AM4 / Écran mobile Amende
  function renderDetailAmendeMobile(data) {
    const a = data.amende;
    const cand = a.conducteur || a.conducteurPropose;

    const nodes = [
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: () => { vue = 'liste'; render(); } }, [iconChevronLeft(), 'Amendes et sinistres']),
      ]),
      el('h2', { textContent: a.infraction }),
      el('p', { className: 'pf-mut2', textContent: `Avis du ${formatDateCourte(a.dateAvis)} · ${formatEuros(a.montantForfaitaireCentimes)}` }),
    ];

    if (a.statut === 'designee' && a.conducteur) {
      nodes.push(el('div', { className: 'pf-sa-info' }, [
        el('div', {}, [
          el('b', { textContent: `${a.conducteur.prenom} ${a.conducteur.nom.slice(0, 1)}. désigné le ${formatDateCourte(a.designeeLe)}` }),
          'Il reçoit l’avis à son nom. Il a été prévenu.',
        ]),
      ]));
    }

    nodes.push(el('div', { className: 'pf-sa-kpis3' }, [
      el('div', {}, [el('small', { textContent: 'Montant' }), el('b', { textContent: formatEuros(a.montantForfaitaireCentimes) })]),
      el('div', {}, [el('small', { textContent: 'Points' }), el('b', { textContent: String(a.points ?? 0) })]),
      el('div', {}, [el('small', { textContent: 'Coût entreprise' }), el('b', { textContent: a.statut === 'designee' ? '0 €' : formatEuros(a.payeeMontantCentimes ?? a.montantForfaitaireCentimes) })]),
    ]));

    if (a.statut === 'a_designer') {
      if (cand) {
        nodes.push(el('div', { className: 'pf-sa-who' }, [
          el('span', { className: 'pf-av', textContent: initiales(cand.prenom, cand.nom) }),
          el('div', {}, [
            el('b', { textContent: `${cand.prenom} ${cand.nom.slice(0, 1)}. conduisait ce véhicule` }),
            el('span', { textContent: a.raisonProposition || '' }),
          ]),
        ]));
      }
      nodes.push(
        cand ? el('button', { type: 'button', className: 'pf-mcta is-primary', textContent: `Désigner ${cand.prenom} ${cand.nom.slice(0, 1)}.`, onClick: () => { vue = 'designer'; render(); } }) : null,
        el('button', { type: 'button', className: 'pf-mcta', textContent: 'Payer', onClick: () => { vue = 'payer'; render(); } }),
      );
    }

    if ((data.evenements || []).length > 0) {
      nodes.push(
        el('div', { className: 'pf-mgt', textContent: 'Historique' }),
        el('div', { className: 'pf-sa-tl' }, data.evenements.map((e) => el('div', { className: 'pf-sa-tl-item is-done' }, [
          el('b', { textContent: e.libelle }),
          el('span', { textContent: ` · ${formatDateCourte(e.date)}${e.detail ? ` · ${e.detail}` : ''}` }),
        ]))),
      );
    }

    container.replaceChildren(...nodes.filter(Boolean));
  }

  // ------------------------------------------------------------------ AM3 : Désigner mobile
  async function renderDesignerMobile(data) {
    const a = data.amende;
    const cand = a.conducteur || a.conducteurPropose;
    container.replaceChildren(el('p', { className: 'pf-mut2', textContent: 'Préparation…' }));
    try {
      const prep = await preparerDesignation(a.id, cand?.id || null);
      const c = prep.conducteur;
      let prevenir = prep.prevenirParDefaut !== false;
      const tout = [
        `N° avis : ${prep.numeroAvis}`,
        `Nom : ${c.nom.toUpperCase()} ${c.prenom}`,
        `Naissance : ${[c.dateNaissance, c.lieuNaissance].filter(Boolean).join(' · ') || '—'}`,
        `Adresse : ${c.adressePostale || '—'}`,
        `Permis : ${c.permisNumero || '—'}`,
        `Délivré le : ${c.permisDelivreLe || '—'}`,
      ].join('\n');

      const btnCopier = el('button', {
        type: 'button',
        className: 'pf-btn is-secondary',
        textContent: 'Tout copier',
        onClick: () => navigator.clipboard?.writeText(tout).then(() => { btnCopier.textContent = 'Copié'; }),
      });

      const ligneInfo = (k, v) => el('div', { className: 'pf-mrow' }, [
        el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: k }), el('b', { textContent: v || 'À compléter' })]),
      ]);

      container.replaceChildren(
        el('div', { className: 'pf-mback-bar' }, [
          el('button', { type: 'button', className: 'pf-mback', onClick: () => { vue = 'amende'; render(); } }, [iconChevronLeft(), 'Annuler']),
          el('b', { textContent: `Désigner ${c.prenom} ${c.nom.slice(0, 1)}.` }),
        ]),
        el('div', { className: 'pf-mgrp' }, [
          ligneInfo('N° de l’avis', prep.numeroAvis),
          ligneInfo('Nom', `${c.nom.toUpperCase()} ${c.prenom}`),
          ligneInfo('Naissance', [c.dateNaissance, c.lieuNaissance].filter(Boolean).join(' · ')),
          ligneInfo('Adresse', c.adressePostale),
          ligneInfo('N° de permis', c.permisNumero),
          ligneInfo('Délivré le', c.permisDelivreLe),
        ]),
        el('div', { className: 'pf-sa-acts' }, [
          btnCopier,
          el('a', { className: 'pf-btn is-secondary', href: prep.regles.urlDesignation, target: '_blank', rel: 'noopener noreferrer', textContent: prep.regles.libelleSiteDesignation }),
        ]),
        el('div', { className: 'pf-mgrp' }, [
          el('div', { className: 'pf-mrow' }, [
            el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: `Prévenir ${c.prenom}` })]),
            interrupteur(prevenir, (v) => { prevenir = v; }, 'Prévenir'),
          ]),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-mcta is-primary',
          textContent: 'C’est fait, je l’ai désigné',
          onClick: async () => {
            await designerAmende({ id: a.id, conducteur_id: c.id, designee_le: new Date().toISOString().slice(0, 10), prevenir_conducteur: prevenir });
            vue = 'liste';
            statutAmende = 'designee';
            notifierMaj();
            charger();
          },
        }),
      );
    } catch (err) {
      container.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de préparer.' }));
    }
  }

  // ------------------------------------------------------------------ AM5 : Payer mobile
  function renderPayerMobile(data) {
    const a = data.amende;
    let ajouterCouts = true;
    const inpMontant = el('input', { className: 'pf-inp', type: 'number', step: '0.01', value: String((a.montantMinoreCentimes ?? a.montantForfaitaireCentimes) / 100) });
    const inpDate = el('input', { className: 'pf-inp', type: 'date', value: new Date().toISOString().slice(0, 10) });
    const inpJustif = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,.pdf' });

    const form = el('form', {
      onSubmit: async (ev) => {
        ev.preventDefault();
        const fd = new FormData();
        fd.append('id', a.id);
        fd.append('montant_centimes', String(Math.round(Number(inpMontant.value || 0) * 100)));
        fd.append('payee_le', inpDate.value);
        fd.append('ajouter_couts', ajouterCouts ? '1' : '0');
        if (inpJustif.files?.[0]) fd.append('justificatif', inpJustif.files[0]);
        await payerAmende(fd);
        vue = 'liste';
        statutAmende = 'payee';
        notifierMaj();
        charger();
      },
    }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Montant (€)' }), inpMontant]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Date' }), inpDate]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: 'Joindre la confirmation (facultatif)' }), inpJustif]),
      el('div', { className: 'pf-mgrp' }, [
        el('div', { className: 'pf-mrow' }, [
          el('span', { className: 'pf-mrow-body' }, [el('b', { textContent: 'Ajouter aux coûts' }), el('span', { className: 'pf-mrow-sub', textContent: 'Catégorie « Amendes »' })]),
          interrupteur(true, (v) => { ajouterCouts = v; }, 'Ajouter aux coûts'),
        ]),
      ]),
      el('p', { className: 'pf-sa-small', textContent: 'Une amende ne peut pas être retenue sur le salaire.' }),
      el('button', { type: 'submit', className: 'pf-mcta is-primary', textContent: 'Enregistrer' }),
    ]);

    container.replaceChildren(
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: () => { vue = 'amende'; render(); } }, [iconChevronLeft(), 'Annuler']),
        el('b', { textContent: 'Paiement' }),
      ]),
      form,
    );
  }

  // ------------------------------------------------------------------ AM6 & AM7 : Sinistre mobile
  function renderDetailSinistreMobile(data) {
    const s = data.sinistre;
    const ass = data.assureur || {};
    const nodes = [
      el('div', { className: 'pf-mback-bar' }, [
        el('button', { type: 'button', className: 'pf-mback', onClick: () => { vue = 'liste'; render(); } }, [iconChevronLeft(), 'Sinistres']),
      ]),
      el('h2', { textContent: s.titre }),
      el('p', { className: 'pf-mut2', textContent: `${s.vehicule.marque} ${s.vehicule.modele}${s.conducteur ? ` · ${s.conducteur.prenom} ${s.conducteur.nom.slice(0, 1)}.` : ''} · ${formatDateHeure(s.dateSinistre)}` }),
    ];

    if (s.statut === 'declare') {
      // AM7 : Sinistre à déclarer.
      nodes.push(el('div', { className: 'pf-sa-dl45' }, [
        el('b', { textContent: `À déclarer à l’assureur avant le ${formatDateCourte(s.dateLimiteAssureur)}` }),
        el('span', { textContent: `${s.delaiAssureurJoursOuvres} jours ouvrés après le sinistre (2 pour un vol).` }),
      ]));
      if (ass.nom || ass.contrat) {
        nodes.push(
          el('div', { className: 'pf-mgt', textContent: 'Assureur de la flotte' }),
          el('div', { className: 'pf-mgrp' }, [
            el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Assureur' }), el('b', { textContent: ass.nom || '—' })])]),
            el('div', { className: 'pf-mrow' }, [el('span', { className: 'pf-mrow-body' }, [el('span', { className: 'pf-mrow-sub', textContent: 'Contrat' }), el('b', { textContent: ass.contrat || '—' })])]),
          ]),
        );
      }
      const mailto = ass.email
        ? `mailto:${encodeURIComponent(ass.email)}?subject=${encodeURIComponent(`Déclaration sinistre · ${s.vehicule.plaque}`)}&body=${encodeURIComponent(`Contrat : ${ass.contrat || '—'}\nVéhicule : ${s.vehicule.marque} ${s.vehicule.modele} (${s.vehicule.plaque})\nSinistre : ${s.titre}\nDate : ${s.dateSinistre}\nLieu : ${s.lieu || '—'}`)}`
        : null;

      nodes.push(
        ass.telephone ? el('a', { className: 'pf-mcta', href: `tel:${ass.telephone.replace(/\s+/g, '')}`, textContent: 'Appeler' }) : null,
        mailto ? el('a', { className: 'pf-mcta', href: mailto, textContent: 'Envoyer par e-mail' }) : null,
        el('button', {
          type: 'button',
          className: 'pf-mcta is-primary',
          textContent: 'C’est déclaré',
          onClick: async () => {
            await declarerSinistreAssureur({ id: s.id, date_declaration: new Date().toISOString().slice(0, 10) });
            const maj = await getSinistre(s.id);
            courant = maj;
            notifierMaj();
            render();
          },
        }),
        el('p', { className: 'pf-sa-small', textContent: '« Envoyer par e-mail » prépare un message avec les informations du dossier.' }),
      );
    } else {
      // AM6 : Sinistre en cours / clos.
      nodes.push(
        el('div', { className: 'pf-sa-kpis3' }, [
          el('div', {}, [el('small', { textContent: 'Franchise' }), el('b', { textContent: formatEuros(s.franchiseCentimes) })]),
          el('div', {}, [el('small', { textContent: s.statut === 'clos' ? 'Reste à charge' : 'Devis' }), el('b', { textContent: formatEuros(s.statut === 'clos' ? s.resteAChargeCentimes : s.devisCentimes) })]),
          el('div', {}, [el('small', { textContent: 'Statut' }), el('b', { textContent: statutSinistreInfo(s.statut).label })]),
        ]),
        el('div', { className: 'pf-sa-tl' }, (data.etapes || []).map((e) => el('div', { className: `pf-sa-tl-item${e.statut === 'fait' ? ' is-done' : ''}` }, [
          el('b', { textContent: e.libelle }),
          el('span', { textContent: ` · ${formatDateCourte(e.date)}${e.note ? ` · ${e.note}` : ''}` }),
        ]))),
      );
      if (s.statut !== 'clos') {
        nodes.push(
          el('button', {
            type: 'button',
            className: 'pf-mcta',
            textContent: 'Ajouter une étape',
            onClick: async () => {
              const lib = window.prompt('Étape (ex. Expertise, Réparation) :');
              if (!lib || !lib.trim()) return;
              await addEtapeSinistre({ sinistre_id: s.id, libelle: lib.trim(), date_etape: new Date().toISOString().slice(0, 10) });
              courant = await getSinistre(s.id);
              render();
            },
          }),
          el('button', {
            type: 'button',
            className: 'pf-mcta is-primary',
            textContent: 'Clore',
            onClick: async () => {
              await cloreSinistre({ id: s.id, cout_reparations_centimes: s.devisCentimes ?? 0, remboursement_centimes: 0, cloture_le: new Date().toISOString().slice(0, 10), ajouter_couts: false });
              vue = 'liste';
              statutSinistre = 'clos';
              notifierMaj();
              charger();
            },
          }),
        );
      }
    }

    container.replaceChildren(...nodes.filter(Boolean));
  }

  charger();
}
