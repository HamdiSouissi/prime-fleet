// Phase 7 — Réglages › Abonnement (C3, C4, C5, C6, C7, C8, C9, C10, CM2–CM6) et Langue (CM9).

import {
  changerForfaitAbonnement,
  createCheckoutAbonnement,
  exporterDonneesEntreprise,
  fetchBlobApi,
  getAbonnement,
  openPortailStripe,
  reprendreAbonnement,
  resilierAbonnement,
  saveUserLangue,
} from '../api.js';
import { el } from '../format.js';
import { formatCurrency, formatDateLocal, getLang, initI18n, t } from '../i18n.js';

async function telechargerExportZip() {
  const res = await exporterDonneesEntreprise();
  if (!res?.url) return;
  const blob = await fetchBlobApi(res.url);
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: 'prime-fleet-export.zip' });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function ouvrirModale(titre, sousTitre, corps) {
  const backdrop = el('div', { className: 'pf-sheet-backdrop', role: 'dialog', 'aria-modal': 'true' });
  const sheet = el('div', { className: 'pf-sheet' }, [
    el('div', { className: 'pf-shh' }, [
      el('div', {}, [
        el('h4', { textContent: titre }),
        sousTitre ? el('span', { className: 'pf-mut2', textContent: sousTitre }) : null,
      ]),
    ]),
    ...(Array.isArray(corps) ? corps : [corps]),
  ]);
  const fermer = () => { backdrop.remove(); };
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) fermer();
  });
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);
  return { fermer };
}

export function renderSectionAbonnement(host, { signal }) {
  host.replaceChildren(el('p', { className: 'pf-rg-note', textContent: 'Chargement…' }));

  let periodicite = 'mensuel';
  let forfaitChoisi = null;

  const charger = () => {
    getAbonnement().then((data) => {
      if (signal?.aborted || !host.isConnected) return;
      const abo = data.abonnement;
      const forfaits = data.forfaits || [];
      const fact = data.facturation || {};
      const factures = data.factures || [];
      forfaitChoisi = forfaitChoisi || abo.forfait || abo.forfaitConseille || forfaits[0]?.code;
      periodicite = abo.periodicite || periodicite;

      const render = () => {
        const nodes = [];

        // En-tête statut (essai / actif / impayé / lecture seule)
        if (abo.statut === 'impaye') {
          // C8 : Paiement refusé
          nodes.push(el('div', { className: 'pf-mban is-danger' }, [
            el('div', {}, [
              el('b', { textContent: t('abo.paiement_refuse') }),
              `Mettez à jour votre moyen de paiement avant le ${formatDateLocal(abo.graceJusquau)}. Après, l’espace passe en lecture seule ; aucune donnée n’est perdue.`,
            ]),
            el('button', {
              type: 'button',
              className: 'pf-btn is-primary',
              textContent: t('abo.maj_paiement'),
              onClick: async () => {
                const res = await openPortailStripe();
                if (res?.url) window.location.href = res.url;
              },
            }),
          ]));
        } else if (abo.statut === 'essai') {
          nodes.push(el('div', { className: 'pf-mban' }, [
            el('div', {}, [
              el('b', { textContent: t('abo.essai_gratuit') }),
              `Jusqu’au ${formatDateLocal(abo.essaiJusquau)} · ${abo.joursEssaiRestants} jours restants`,
            ]),
            el('span', { className: 'pf-pill', textContent: 'Essai' }),
          ]));
        } else if (abo.lectureSeule) {
          nodes.push(el('div', { className: 'pf-mban is-danger' }, [
            el('div', {}, [
              el('b', { textContent: t('abo.essai_termine') }),
              abo.suppressionPrevueLe ? t('abo.suppression_prevue', { date: formatDateLocal(abo.suppressionPrevueLe) }) : '',
            ]),
            el('button', {
              type: 'button',
              className: 'pf-btn is-secondary',
              textContent: t('abo.exporter_donnees'),
              onClick: async () => {
                await telechargerExportZip();
              },
            }),
          ]));
        } else if (abo.statut === 'actif') {
          // C6 : Forfait actif
          const fActuel = forfaits.find((f) => f.code === abo.forfait);
          const prixActuel = fActuel
            ? (abo.periodicite === 'annuel' ? fActuel.prixAnnuelHtCentimes : fActuel.prixMensuelHtCentimes)
            : null;
          nodes.push(
            el('div', { className: 'pf-rg-group' }, [
              el('div', { className: 'pf-rg-row' }, [
                el('div', { className: 'pf-rg-txt' }, [
                  el('b', { textContent: fActuel ? t('abo.jusqua_vehicules', { max: fActuel.maxVehicules }) : 'Forfait actif' }),
                  el('span', { textContent: `${prixActuel != null ? `${formatCurrency(prixActuel)} ${abo.periodicite === 'annuel' ? t('abo.ht_par_an') : t('abo.ht_par_mois')}` : ''} · ${abo.vehiculesActifs} véhicules sur ${abo.maxVehicules}` }),
                ]),
                el('span', { className: 'pf-pill is-green', textContent: 'Actif' }),
              ]),
              abo.periodePayeeFin ? el('div', { className: 'pf-rg-row' }, [
                el('div', { className: 'pf-rg-txt' }, [
                  el('b', { textContent: t('abo.prochain_prelevement') }),
                  el('span', { textContent: formatDateLocal(abo.periodePayeeFin) }),
                ]),
              ]) : null,
              el('div', { className: 'pf-rg-row' }, [
                el('div', { className: 'pf-rg-txt' }, [
                  el('b', { textContent: t('abo.moyen_paiement') }),
                  el('span', { textContent: 'Carte bancaire ou prélèvement SEPA (Stripe)' }),
                ]),
                el('button', {
                  type: 'button',
                  className: 'pf-btn is-secondary',
                  textContent: t('abo.modifier'),
                  onClick: async () => {
                    const res = await openPortailStripe();
                    if (res?.url) window.location.href = res.url;
                  },
                }),
              ]),
            ]),
          );

          if (factures.length > 0) {
            nodes.push(
              el('div', { className: 'pf-rg-title', textContent: t('abo.factures') }),
              el('div', { className: 'pf-rg-group' }, factures.map((inv) => el('div', { className: 'pf-inv-row' }, [
                el('span', { textContent: formatDateLocal(inv.date) }),
                el('b', { textContent: `Facture ${inv.numero}` }),
                el('span', { textContent: formatCurrency(inv.montantCentimes) }),
                inv.pdfUrl ? el('a', { href: inv.pdfUrl, target: '_blank', rel: 'noopener noreferrer', textContent: 'PDF' }) : el('span'),
              ]))),
            );
          }

          nodes.push(
            el('div', { className: 'pf-rg-group' }, [
              abo.periodicite === 'mensuel' && fActuel ? el('div', { className: 'pf-rg-row' }, [
                el('div', { className: 'pf-rg-txt' }, [
                  el('b', { textContent: t('abo.passer_annuel') }),
                  el('span', { textContent: `2 mois offerts : ${formatCurrency(fActuel.prixAnnuelHtCentimes)} ${t('abo.ht_par_an')}` }),
                ]),
                el('button', {
                  type: 'button',
                  className: 'pf-btn is-secondary',
                  textContent: t('abo.passer_annuel'),
                  onClick: async () => {
                    await changerForfaitAbonnement(fActuel.code, 'annuel');
                    charger();
                  },
                }),
              ]) : null,
              abo.resiliationPour
                ? el('div', { className: 'pf-rg-row' }, [
                  el('div', { className: 'pf-rg-txt' }, [
                    el('b', { textContent: `Résiliation prévue le ${formatDateLocal(abo.resiliationPour)}` }),
                  ]),
                  el('button', {
                    type: 'button',
                    className: 'pf-btn is-primary',
                    textContent: t('abo.reprendre'),
                    onClick: async () => { await reprendreAbonnement(); charger(); },
                  }),
                ])
                : el('div', { className: 'pf-rg-row' }, [
                  el('div', { className: 'pf-rg-txt' }, [
                    el('b', { textContent: t('abo.resilier') }),
                    el('span', { textContent: t('abo.resilier_effet') }),
                  ]),
                  el('button', {
                    type: 'button',
                    className: 'pf-btn is-secondary',
                    textContent: 'Résilier',
                    onClick: () => ouvrirFeuilleResilier(abo, charger),
                  }),
                ]),
            ]),
            el('p', { className: 'pf-sa-small', textContent: '« Modifier » et les factures s’ouvrent sur l’espace client sécurisé de Stripe.' }),
          );
        }

        // Grille des forfaits (C3 / CM2) : affichée en essai, lecture seule, ou changement de forfait
        if (abo.statut !== 'actif') {
          const segs = el('div', { className: 'pf-segs' }, [
            el('button', { type: 'button', className: `pf-seg-btn${periodicite === 'mensuel' ? ' is-on' : ''}`, textContent: t('abo.mensuel'), onClick: () => { periodicite = 'mensuel'; render(); } }),
            el('button', { type: 'button', className: `pf-seg-btn${periodicite === 'annuel' ? ' is-on' : ''}`, textContent: t('abo.annuel_offre'), onClick: () => { periodicite = 'annuel'; render(); } }),
          ]);

          const grid = el('div', { className: 'pf-plan-grid' }, [
            ...forfaits.map((f) => {
              const prix = periodicite === 'annuel' ? Math.round(f.prixAnnuelHtCentimes / 12) : f.prixMensuelHtCentimes;
              const isOn = forfaitChoisi === f.code;
              const isConseille = abo.forfaitConseille === f.code;
              return el('button', {
                type: 'button',
                className: `pf-plan-card${isOn ? ' is-on' : ''}`,
                onClick: () => { forfaitChoisi = f.code; render(); },
              }, [
                el('b', { textContent: t('abo.jusqua_vehicules', { max: f.maxVehicules }) }),
                el('em', { textContent: formatCurrency(prix) }),
                el('small', { textContent: t('abo.ht_par_mois') }),
                isConseille ? el('span', { className: 'pf-plan-tag', textContent: t('abo.votre_flotte', { nb: abo.vehiculesActifs }) }) : null,
              ]);
            }),
            el('a', {
              className: 'pf-plan-card',
              href: `mailto:${encodeURIComponent(abo.contactSurDevis)}?subject=${encodeURIComponent('Prime Fleet — Forfait plus de 30 véhicules')}`,
            }, [
              el('b', { textContent: t('abo.plus_de_30') }),
              el('em', { textContent: t('abo.sur_devis') }),
              el('small', { textContent: t('abo.nous_contacter') }),
            ]),
          ]);

          const sel = forfaits.find((f) => f.code === forfaitChoisi) || forfaits[0];
          const prixHt = sel ? (periodicite === 'annuel' ? sel.prixAnnuelHtCentimes : sel.prixMensuelHtCentimes) : 0;
          const prixTtc = Math.round(prixHt * (100 + (abo.tauxTvaPourcent ?? 20)) / 100);

          nodes.push(
            el('div', { className: 'pf-rg-title', textContent: t('abo.choisir_forfait') }),
            segs,
            grid,
            el('p', { className: 'pf-sa-small', textContent: t('abo.toutes_fonctions') }),
            sel ? el('div', { className: 'pf-rg-group' }, [
              el('div', { className: 'pf-rg-row' }, [
                el('div', { className: 'pf-rg-txt' }, [
                  el('b', { textContent: `${t('abo.jusqua_vehicules', { max: sel.maxVehicules })} · ${periodicite === 'annuel' ? t('abo.annuel_offre') : t('abo.mensuel')}` }),
                  el('span', { textContent: `${formatCurrency(prixHt)} HT, soit ${formatCurrency(prixTtc)} TTC. Sans engagement.` }),
                ]),
                el('button', {
                  type: 'button',
                  className: 'pf-btn is-primary',
                  textContent: t('abo.choisir_ce_forfait'),
                  onClick: () => ouvrirRecapitulatifC4(sel, periodicite, abo, fact),
                }),
              ]),
            ]) : null,
          );
        }

        host.replaceChildren(...nodes.filter(Boolean));
      };

      render();
    }).catch((err) => {
      if (!signal?.aborted) {
        host.replaceChildren(el('p', { className: 'pf-feedback is-err', textContent: err.message || 'Impossible de charger l’abonnement.' }));
      }
    });
  };

  charger();
}

// ------------------------------------------------------------------ C4 / CM3 : Récapitulatif avant paiement Stripe
function ouvrirRecapitulatifC4(forfait, periodicite, abo, fact) {
  const prixHt = periodicite === 'annuel' ? forfait.prixAnnuelHtCentimes : forfait.prixMensuelHtCentimes;
  const taux = abo.tauxTvaPourcent ?? 20;
  const tva = Math.round(prixHt * taux / 100);
  const ttc = prixHt + tva;
  const estIt = (fact.pays || 'FR').toUpperCase() === 'IT';

  const inpRaison = el('input', { className: 'pf-inp', type: 'text', value: fact.raisonSociale || '' });
  const inpSiret = el('input', { className: 'pf-inp', type: 'text', value: fact.siret || '' });
  const inpCf = el('input', { className: 'pf-inp', type: 'text', value: fact.codiceFiscale || '' });
  const inpTva = el('input', { className: 'pf-inp', type: 'text', value: fact.numeroTva || '' });
  const inpEmail = el('input', { className: 'pf-inp', type: 'email', value: fact.email || '' });
  const inpAdr = el('input', { className: 'pf-inp', type: 'text', value: fact.adresse || '' });
  const fb = el('div', { className: 'pf-feedback' });

  const form = el('form', {
    onSubmit: async (ev) => {
      ev.preventDefault();
      fb.className = 'pf-feedback';
      fb.textContent = 'Redirection vers Stripe…';
      try {
        const res = await createCheckoutAbonnement({
          forfait: forfait.code,
          periodicite,
          facturation: {
            raison_sociale: inpRaison.value.trim(),
            siret: inpSiret.value.trim(),
            codice_fiscale: estIt ? inpCf.value.trim() : null,
            numero_tva: inpTva.value.trim(),
            email: inpEmail.value.trim(),
            adresse: inpAdr.value.trim(),
          },
        });
        if (res?.url) {
          window.location.href = res.url;
        }
      } catch (err) {
        fb.className = 'pf-feedback is-err';
        fb.textContent = err.message || 'Impossible de lancer le paiement.';
      }
    },
  }, [
    el('div', { className: 'pf-rg-group' }, [
      el('div', { className: 'pf-abo-tot' }, [el('span', { textContent: periodicite === 'annuel' ? 'Forfait annuel' : 'Forfait mensuel' }), el('b', { textContent: `${formatCurrency(prixHt)} HT` })]),
      el('div', { className: 'pf-abo-tot' }, [el('span', { textContent: abo.autoliquidation ? 'TVA (autoliquidation)' : `TVA ${taux} %` }), el('b', { textContent: formatCurrency(tva) })]),
      el('div', { className: 'pf-abo-tot is-strong' }, [el('span', { textContent: periodicite === 'annuel' ? 'Total par an' : 'Total par mois' }), el('b', { textContent: `${formatCurrency(ttc)} TTC` })]),
    ]),
    el('div', { className: 'pf-rg-title', textContent: 'Pour les factures' }),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: t('reg.raison_sociale') }), inpRaison]),
    el('div', { className: 'pf-f2' }, [
      el('div', { className: 'pf-fld' }, [el('label', { textContent: estIt ? t('reg.partita_iva') : t('reg.siret') }), inpSiret]),
      el('div', { className: 'pf-fld' }, [el('label', { textContent: t('reg.tva') }), inpTva]),
    ]),
    estIt ? el('div', { className: 'pf-fld' }, [el('label', { textContent: t('reg.codice_fiscale') }), inpCf]) : null,
    el('div', { className: 'pf-fld' }, [el('label', { textContent: t('reg.email_factures') }), inpEmail]),
    el('div', { className: 'pf-fld' }, [el('label', { textContent: t('reg.adresse') }), inpAdr]),
    abo.statut === 'essai' && abo.essaiJusquau
      ? el('p', { className: 'pf-sa-small', textContent: `Premier prélèvement le ${formatDateLocal(abo.essaiJusquau)}, à la fin de l’essai.` })
      : null,
    fb,
    el('div', { className: 'pf-shf' }, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: 'Annuler', onClick: () => fermer() }),
      el('span', { className: 'pf-spacer' }),
      el('button', { type: 'submit', className: 'pf-btn is-primary', textContent: t('abo.continuer_paiement') }),
    ]),
  ]);

  const { fermer } = ouvrirModale(t('abo.jusqua_vehicules', { max: forfait.maxVehicules }), periodicite === 'annuel' ? t('abo.annuel_offre') : `${t('abo.mensuel')} · sans engagement`, form);
}

// ------------------------------------------------------------------ C10 : Résilier
function ouvrirFeuilleResilier(abo, onDone) {
  const fb = el('div', { className: 'pf-feedback' });
  const corps = [
    el('p', { textContent: `Votre forfait reste actif jusqu’au ${formatDateLocal(abo.periodePayeeFin)}, fin de la période payée. Ensuite l’espace passe en lecture seule, puis les données sont supprimées 90 jours plus tard.` }),
    el('div', { className: 'pf-rg-group' }, [
      el('div', { className: 'pf-rg-row' }, [
        el('div', { className: 'pf-rg-txt' }, [
          el('b', { textContent: t('abo.exporter_donnees') }),
          el('span', { textContent: 'Véhicules, conducteurs, échéances, coûts et documents (ZIP)' }),
        ]),
        el('button', {
          type: 'button',
          className: 'pf-btn is-secondary',
          textContent: 'Exporter',
          onClick: async () => {
            await telechargerExportZip();
          },
        }),
      ]),
    ]),
    fb,
    el('div', { className: 'pf-shf' }, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: t('abo.reprendre'), onClick: () => fermer() }),
      el('span', { className: 'pf-spacer' }),
      el('button', {
        type: 'button',
        className: 'pf-btn is-danger',
        textContent: `Résilier au ${formatDateLocal(abo.periodePayeeFin)}`,
        onClick: async () => {
          try {
            await resilierAbonnement();
            fermer();
            onDone?.();
          } catch (err) {
            fb.className = 'pf-feedback is-err';
            fb.textContent = err.message || 'Impossible de résilier.';
          }
        },
      }),
    ]),
  ];
  const { fermer } = ouvrirModale(t('abo.resilier'), null, corps);
}

// ------------------------------------------------------------------ C7 : Forfait dépassé (16e véhicule)
export function ouvrirFeuilleForfaitDepasse(dep, { onUpgraded }) {
  const fb = el('div', { className: 'pf-feedback' });
  const corps = [
    el('p', { textContent: `Votre flotte compte déjà ${dep.vehiculesActifs} véhicules. Votre forfait actuel en compte ${dep.maxActuel}.` }),
    dep.surDevis
      ? el('p', { textContent: `Au-delà de ${dep.maxActuel} véhicules, contactez-nous à ${dep.contactSurDevis}.` })
      : el('div', { className: 'pf-rg-group' }, [
        el('div', { className: 'pf-abo-tot' }, [el('span', { textContent: 'Nouveau forfait' }), el('b', { textContent: `${formatCurrency(dep.prixHtCentimes)} HT` })]),
        el('div', { className: 'pf-abo-tot is-strong' }, [el('span', { textContent: 'TTC' }), el('b', { textContent: `${formatCurrency(dep.prixTtcCentimes)} TTC` })]),
      ]),
    fb,
    el('div', { className: 'pf-shf' }, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: t('abo.ne_pas_ajouter'), onClick: () => fermer() }),
      el('span', { className: 'pf-spacer' }),
      !dep.surDevis ? el('button', {
        type: 'button',
        className: 'pf-btn is-primary',
        textContent: t('abo.forfait_depasse_cta'),
        onClick: async () => {
          try {
            await changerForfaitAbonnement(dep.forfaitSuivant, dep.periodicite || 'mensuel');
            fermer();
            onUpgraded?.();
          } catch (err) {
            fb.className = 'pf-feedback is-err';
            fb.textContent = err.message || 'Impossible de changer de forfait.';
          }
        },
      }) : null,
    ]),
  ];
  const { fermer } = ouvrirModale(dep.maxSuivant ? t('abo.forfait_depasse_titre', { max: dep.maxSuivant }) : t('abo.sur_devis'), null, corps);
}

// ------------------------------------------------------------------ C9 / CM6 : Modale lecture seule gestionnaire
export function afficherModaleLectureSeule(abo, { onChoisirForfait }) {
  const overlay = el('div', { className: 'pf-lock-overlay', role: 'dialog', 'aria-modal': 'true' });
  const card = el('div', { className: 'pf-lock-card' }, [
    el('h3', { textContent: t('abo.essai_termine') }),
    el('p', { textContent: t('abo.essai_termine_desc', { nb: abo.vehiculesActifs ?? 0 }) }),
    el('div', { className: 'pf-lock-acts' }, [
      el('button', { type: 'button', className: 'pf-btn is-secondary', textContent: t('abo.consulter_lecture_seule'), onClick: () => overlay.remove() }),
      el('button', { type: 'button', className: 'pf-btn is-primary', textContent: t('abo.choisir_forfait'), onClick: () => { overlay.remove(); onChoisirForfait?.(); } }),
    ]),
    abo.suppressionPrevueLe ? el('p', { className: 'pf-sa-small' }, [
      `${t('abo.suppression_prevue', { date: formatDateLocal(abo.suppressionPrevueLe) })} `,
      el('button', {
        type: 'button',
        className: 'pf-alink',
        textContent: t('abo.exporter_donnees'),
        onClick: async () => {
          const res = await exporterDonneesEntreprise();
          if (res?.url) window.location.href = res.url;
        },
      }),
    ]) : null,
  ]);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

// ------------------------------------------------------------------ C5 : Retour après paiement Stripe
export function afficherRetourPaiementC5(abo) {
  const overlay = el('div', { className: 'pf-lock-overlay', role: 'dialog', 'aria-modal': 'true' });
  const card = el('div', { className: 'pf-lock-card' }, [
    el('h3', { textContent: t('abo.forfait_actif') }),
    el('p', { textContent: 'Votre abonnement est pris en compte. La facture vous est envoyée par e-mail par Stripe.' }),
    el('div', { className: 'pf-lock-acts' }, [
      el('button', { type: 'button', className: 'pf-btn is-primary', textContent: 'Continuer', onClick: () => overlay.remove() }),
    ]),
  ]);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

// ------------------------------------------------------------------ CM9 : Choisir sa langue (tous les utilisateurs)
export function renderSectionLangue(host, { onLangueChanged }) {
  const feedback = el('div', { className: 'pf-feedback' });
  const current = getLang();

  const choisir = async (code) => {
    feedback.className = 'pf-feedback';
    feedback.textContent = '';
    try {
      const res = await saveUserLangue(code);
      initI18n(res.langueEffective, res.dict);
      feedback.className = 'pf-feedback is-ok';
      feedback.textContent = t('reg.enregistre');
      onLangueChanged?.(res.langueEffective);
    } catch (err) {
      feedback.className = 'pf-feedback is-err';
      feedback.textContent = err.message || t('err.reseau');
    }
  };

  host.replaceChildren(
    el('div', { className: 'pf-rg-group' }, [
      el('button', {
        type: 'button',
        className: 'pf-rg-row',
        onClick: () => choisir('fr'),
      }, [
        el('div', { className: 'pf-rg-txt' }, [el('b', {}, [el('span', { className: 'pf-flag is-fr' }), 'Français'])]),
        current === 'fr' ? el('span', { className: 'pf-pill is-green', textContent: '✓' }) : null,
      ]),
      el('button', {
        type: 'button',
        className: 'pf-rg-row',
        onClick: () => choisir('it'),
      }, [
        el('div', { className: 'pf-rg-txt' }, [el('b', {}, [el('span', { className: 'pf-flag is-it' }), 'Italiano'])]),
        current === 'it' ? el('span', { className: 'pf-pill is-green', textContent: '✓' }) : null,
      ]),
    ]),
    el('p', { className: 'pf-sa-small', textContent: t('reg.langue_compte_note') }),
    feedback,
  );
}
