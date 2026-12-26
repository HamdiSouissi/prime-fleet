# Configuration Stripe — Prime Fleet

Prime Fleet appelle l'API Stripe en PHP natif (`src/Services/Stripe/StripeClient.php`, cURL), sans SDK ni Composer. Aucune donnée de carte bancaire ne transite par Prime Fleet : tout passe par **Stripe Checkout** et le **Customer Portal**.

## 1. Produits et prix à créer dans Stripe (mode Test puis Production)

Créez 3 produits dans le tableau de bord Stripe (https://dashboard.stripe.com/products), chacun avec 2 prix récurrents (EUR, hors taxes) :

| Forfait | Clé config | Limite | Prix mensuel HT | Prix annuel HT (10 mois) |
|---|---|---|---|---|
| Prime Fleet · 5 véhicules | `flotte_5` | 5 véhicules | 49,00 € / mois | 490,00 € / an |
| Prime Fleet · 15 véhicules | `flotte_15` | 15 véhicules | 119,00 € / mois | 1 190,00 € / an |
| Prime Fleet · 30 véhicules | `flotte_30` | 30 véhicules | 219,00 € / mois | 2 190,00 € / an |

Reportez les identifiants `price_...` dans `config/config.php` sous `abonnement.forfaits.<cle>.stripe_price_mensuel` et `stripe_price_annuel`.

## 2. Clés et webhook

1. Récupérez votre clé secrète (`sk_test_...` en test, `sk_live_...` en production) et renseignez `abonnement.stripe.secret_key` dans `config/config.php`.
2. Dans **Développeurs › Webhooks**, ajoutez le point de terminaison :
   - URL : `https://<votre-domaine>/api/stripe-webhook.php`
   - Événements à écouter :
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.paid`
     - `invoice.payment_failed`
3. Copiez le secret de signature (`whsec_...`) dans `abonnement.stripe.webhook_secret`.
4. En développement local, utilisez la CLI Stripe :
   ```bash
   stripe listen --forward-to http://prime-fleet.test/api/stripe-webhook.php
   ```

## 3. Espace client (Customer Portal) et moyens de paiement

1. Dans **Paramètres › Facturation › Portail client**, activez le portail et autorisez :
   - la mise à jour du moyen de paiement (carte + prélèvement SEPA),
   - le téléchargement de l'historique des factures.
2. Activez **Carte bancaire** et **Prélèvement SEPA** dans **Paramètres › Moyens de paiement**.
3. **Stripe Tax** est désactivé par défaut (`abonnement.stripe_tax_actif => false`) car payant. Créez à la place un taux de taxe **TVA 20 %, hors taxe** (Catalogue de produits › Taux de taxe) et reportez son identifiant `txr_...` dans `abonnement.stripe.taux_tva_id`. Sans ce taux, l'application refuse d'ouvrir le paiement.

## 4. Mentions obligatoires des factures Stripe (à fournir/valider par Hamdi)

Dans **Paramètres › Facturation › Modèle de facture**, renseignez les mentions légales obligatoires de Prime Vision Solutions :
- Raison sociale complète, forme juridique et capital social
- Adresse du siège social
- N° SIREN / SIRET et RCS (ville d'immatriculation)
- N° de TVA intracommunautaire
- Pénalités de retard et indemnité forfaitaire de recouvrement (40 € B2B)
- Conditions générales de vente et politique de confidentialité (`abonnement.url_cgu`, `abonnement.url_confidentialite`, `abonnement.url_mentions` dans `config/config.php`).

## 5. Cartes de test Stripe

- Paiement accepté : `4242 4242 4242 4242` (date future, CVC quelconque)
- Paiement refusé : `4000 0000 0000 0002`
- 3D Secure requis : `4000 0025 0000 3155`
- IBAN SEPA test accepté : `FR1420041010050500013M02606`
