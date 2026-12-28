<?php
declare(strict_types=1);

namespace PrimeFleet\Security;

/**
 * Droits d'accès par action API (fail-closed : toute action absente de ACTIONS est refusée).
 */
final class Roles
{
    public const GESTIONNAIRE = 'gestionnaire';
    public const CONDUCTEUR = 'conducteur';

    private const TOUS = [self::GESTIONNAIRE, self::CONDUCTEUR];
    private const GESTION = [self::GESTIONNAIRE];

    /** @var list<string> Actions accessibles sans session active. */
    private const PUBLIQUES = [
        'ping',
        'i18n.dict',
        'auth.signup',
        'auth.login',
        'auth.logout',
        'auth.forgot',
        'auth.reset',
        'auth.confirm',
    ];

    /**
     * Table action => rôles autorisés.
     *
     * @var array<string, list<string>>
     */
    private const ACTIONS = [
        'ping' => self::TOUS,
        'i18n.dict' => self::TOUS,
        'auth.signup' => self::TOUS,
        'auth.login' => self::TOUS,
        'auth.logout' => self::TOUS,
        'auth.forgot' => self::TOUS,
        'auth.reset' => self::TOUS,
        'auth.confirm' => self::TOUS,
        'auth.me' => self::TOUS,
        'auth.password' => self::TOUS,
        'equipe.list' => self::GESTION,
        'equipe.create' => self::GESTION,
        'equipe.update' => self::GESTION,
        'equipe.disable' => self::GESTION,
        'equipe.enable' => self::GESTION,
        'equipe.reset_password' => self::GESTION,
        'entreprise.get' => self::GESTION,
        'entreprise.update' => self::GESTION,
        'vehicules.list' => self::GESTION,
        'vehicules.get' => self::GESTION,
        'vehicules.create' => self::GESTION,
        'vehicules.update' => self::GESTION,
        'vehicules.archive' => self::GESTION,
        'vehicules.restore' => self::GESTION,
        'vehicules.envoyer_photo' => self::GESTION,
        'vehicules.lire_photo' => self::GESTION,
        'vehicules.photo' => self::GESTION,
        'vehicules.mine' => [self::CONDUCTEUR],
        'qualifications.list' => self::GESTION,
        'qualifications.save' => self::GESTION,
        'qualifications.delete' => self::GESTION,
        'affectations.assign' => self::GESTION,
        'affectations.end' => self::GESTION,
        'affectations.history' => self::GESTION,
        'documents.list' => self::TOUS,
        'documents.upload' => self::GESTION,
        'documents.download' => self::TOUS,
        'documents.delete' => self::GESTION,
        'documents.lire' => self::GESTION,
        'echeances.list' => self::GESTION,
        'echeances.get' => self::GESTION,
        'echeances.create' => self::GESTION,
        'echeances.rdv' => self::GESTION,
        'echeances.done' => self::GESTION,
        'echeances.postpone' => self::GESTION,
        'echeances.cancel' => self::GESTION,
        'echeances.mine' => [self::CONDUCTEUR],
        'echeances.cible' => self::GESTION,
        'echeances.types' => self::GESTION,
        'echeances.type_save' => self::GESTION,
        'rappels.get' => self::GESTION,
        'rappels.save' => self::GESTION,
        'rappels.test' => self::GESTION,
        'couts.resume' => self::GESTION,
        'couts.export' => self::GESTION,
        'depenses.list' => self::GESTION,
        'depenses.get' => self::GESTION,
        'depenses.create' => self::GESTION,
        'depenses.update' => self::GESTION,
        'depenses.delete' => self::GESTION,
        'factures.upload' => self::TOUS,
        'factures.list' => self::GESTION,
        'factures.get' => self::TOUS,
        'factures.fichier' => self::TOUS,
        'factures.mine' => [self::CONDUCTEUR],
        'factures.completer' => [self::CONDUCTEUR],
        'factures.annuler' => [self::CONDUCTEUR],
        'factures.valider' => self::GESTION,
        'factures.refuser' => self::GESTION,
        'factures.relancer' => self::GESTION,
        'categories.list' => self::GESTION,
        'categories.save' => self::GESTION,
        'categories.delete' => self::GESTION,
        'lecture.get' => self::GESTION,
        'lecture.save' => self::GESTION,
        'releves.create' => [self::CONDUCTEUR],
        'releves.lire_compteur' => [self::CONDUCTEUR],
        'pleins.create' => [self::CONDUCTEUR],
        'anomalies.create' => [self::CONDUCTEUR],
        'anomalies.lire_photo' => [self::CONDUCTEUR],
        'photos.jour' => self::TOUS,
        'anomalies.get' => self::TOUS,
        'anomalies.photo' => self::TOUS,
        'historique.mine' => [self::CONDUCTEUR],
        'conducteur.reglages.get' => [self::CONDUCTEUR],
        'conducteur.reglages.save' => [self::CONDUCTEUR],
        'activite.list' => self::GESTION,
        'activite.vehicule' => self::GESTION,
        'activite.conducteur' => self::GESTION,
        'activite.relancer_km' => self::GESTION,
        'anomalies.list' => self::GESTION,
        'anomalies.prendre_en_charge' => self::GESTION,
        'anomalies.repondre' => self::GESTION,
        'anomalies.regler' => self::GESTION,
        'releves.corriger' => self::GESTION,
        'application_conducteur.get' => self::GESTION,
        'application_conducteur.save' => self::GESTION,
        'application_conducteur.envoyer_lien' => self::GESTION,
        'amendes.upload' => self::GESTION,
        'amendes.create' => self::GESTION,
        'amendes.list' => self::GESTION,
        'amendes.get' => self::GESTION,
        'amendes.fichier' => self::GESTION,
        'amendes.choisir_conducteur' => self::GESTION,
        'amendes.designation.preparer' => self::GESTION,
        'amendes.designer' => self::GESTION,
        'amendes.payer' => self::GESTION,
        'amendes.contester' => self::GESTION,
        'amendes.mine' => [self::CONDUCTEUR],
        'amendes.reglages.get' => self::GESTION,
        'amendes.reglages.save' => self::GESTION,
        'sinistres.proposer_conducteur' => self::GESTION,
        'sinistres.create' => self::TOUS,
        'sinistres.list' => self::GESTION,
        'sinistres.get' => self::TOUS,
        'sinistres.fichier' => self::TOUS,
        'sinistres.declarer_assureur' => self::GESTION,
        'sinistres.etapes.add' => self::GESTION,
        'sinistres.clore' => self::GESTION,
        'sinistres.completer' => self::GESTION,
        'sinistres_amendes.conducteur' => self::GESTION,
        'abonnement.get' => self::TOUS,
        'abonnement.checkout' => self::GESTION,
        'abonnement.portail' => self::GESTION,
        'abonnement.changer' => self::GESTION,
        'abonnement.resilier' => self::GESTION,
        'abonnement.reprendre' => self::GESTION,
        'abonnement.reessayer' => self::GESTION,
        'abonnement.export' => self::GESTION,
        'abonnement.export_download' => self::GESTION,
        'accueil.widgets' => self::GESTION,
        'accueil.widgets_conducteur' => [self::CONDUCTEUR],
        'accueil.detail' => self::TOUS,
        'saisies.relancer' => self::GESTION,
        'notifications.list' => self::GESTION,
        'notifications.lire' => self::GESTION,
        'push.cle' => self::TOUS,
        'push.abonner' => self::TOUS,
        'push.desabonner' => self::TOUS,
    ];

    /** @var list<string> Actions modifiant l'état serveur (exigent X-CSRF-Token si authentifiées). */
    private const ECRITURE = [
        'auth.password',
        'equipe.create',
        'equipe.update',
        'equipe.disable',
        'equipe.enable',
        'equipe.reset_password',
        'entreprise.update',
        'vehicules.create',
        'vehicules.update',
        'vehicules.archive',
        'vehicules.restore',
        'vehicules.envoyer_photo',
        'vehicules.lire_photo',
        'qualifications.save',
        'qualifications.delete',
        'affectations.assign',
        'affectations.end',
        'documents.upload',
        'documents.lire',
        'documents.delete',
        'echeances.create',
        'echeances.rdv',
        'echeances.done',
        'echeances.postpone',
        'echeances.cancel',
        'echeances.type_save',
        'rappels.save',
        'rappels.test',
        'depenses.create',
        'depenses.update',
        'depenses.delete',
        'factures.upload',
        'factures.completer',
        'factures.annuler',
        'factures.valider',
        'factures.refuser',
        'factures.relancer',
        'categories.save',
        'categories.delete',
        'lecture.save',
        'releves.create',
        'releves.lire_compteur',
        'pleins.create',
        'anomalies.create',
        'anomalies.lire_photo',
        'conducteur.reglages.save',
        'activite.relancer_km',
        'anomalies.prendre_en_charge',
        'anomalies.repondre',
        'anomalies.regler',
        'releves.corriger',
        'application_conducteur.save',
        'application_conducteur.envoyer_lien',
        'amendes.upload',
        'amendes.create',
        'amendes.choisir_conducteur',
        'amendes.designer',
        'amendes.payer',
        'amendes.contester',
        'amendes.reglages.save',
        'sinistres.create',
        'sinistres.declarer_assureur',
        'sinistres.etapes.add',
        'sinistres.clore',
        'sinistres.completer',
        'abonnement.checkout',
        'abonnement.portail',
        'abonnement.changer',
        'abonnement.resilier',
        'abonnement.reprendre',
        'abonnement.reessayer',
        'abonnement.export',
        'saisies.relancer',
        'notifications.lire',
        'push.abonner',
        'push.desabonner',
    ];

    /** @var list<string> Actions de lecture autorisées en mode consultation super admin (liste blanche stricte). */
    public const CONSULTATION = [
        'ping',
        'i18n.dict',
        'auth.me',
        'equipe.list',
        'entreprise.get',
        'vehicules.list',
        'vehicules.get',
        'vehicules.photo',
        'vehicules.mine',
        'qualifications.list',
        'affectations.history',
        'documents.list',
        'documents.download',
        'echeances.list',
        'echeances.get',
        'echeances.mine',
        'echeances.cible',
        'echeances.types',
        'rappels.get',
        'couts.resume',
        'couts.export',
        'depenses.list',
        'depenses.get',
        'factures.list',
        'factures.get',
        'factures.fichier',
        'factures.mine',
        'categories.list',
        'lecture.get',
        'photos.jour',
        'anomalies.get',
        'anomalies.photo',
        'anomalies.list',
        'historique.mine',
        'conducteur.reglages.get',
        'activite.list',
        'activite.vehicule',
        'activite.conducteur',
        'application_conducteur.get',
        'amendes.list',
        'amendes.get',
        'amendes.fichier',
        'amendes.mine',
        'amendes.reglages.get',
        'sinistres.list',
        'sinistres.get',
        'sinistres.fichier',
        'sinistres_amendes.conducteur',
        'abonnement.get',
        'accueil.widgets',
        'accueil.widgets_conducteur',
        'accueil.detail',
        'notifications.list',
    ];

    /** @var list<string> Actions exigeant multipart/form-data. */
    private const MULTIPART = [
        'documents.upload',
        'documents.lire',
        'factures.upload',
        'anomalies.create',
        'anomalies.lire_photo',
        'releves.lire_compteur',
        'amendes.upload',
        'vehicules.envoyer_photo',
    ];

    /** @var list<string> Actions POST acceptant JSON ou multipart/form-data. */
    private const MULTIPART_OPTIONNEL = [
        'releves.create',
        'amendes.payer',
        'amendes.contester',
        'sinistres.create',
        'sinistres.etapes.add',
        'sinistres.clore',
        'abonnement.checkout',
        'abonnement.portail',
        'abonnement.changer',
        'abonnement.resilier',
        'abonnement.reprendre',
        'abonnement.reessayer',
        'abonnement.export',
        'saisies.relancer',
    ];

    public static function estPublique(string $action): bool
    {
        return in_array($action, self::PUBLIQUES, true);
    }

    public static function permisEnConsultation(string $action): bool
    {
        return in_array($action, self::CONSULTATION, true);
    }

    public static function connue(string $action): bool
    {
        return array_key_exists($action, self::ACTIONS);
    }

    public static function permis(string $action, string $role): bool
    {
        $autorises = self::ACTIONS[$action] ?? [];

        return in_array($role, $autorises, true);
    }

    public static function ecrit(string $action): bool
    {
        return in_array($action, self::ECRITURE, true);
    }

    public static function estMultipart(string $action): bool
    {
        return in_array($action, self::MULTIPART, true);
    }

    public static function estMultipartOptionnel(string $action): bool
    {
        return in_array($action, self::MULTIPART_OPTIONNEL, true);
    }

    /** Actions d'écriture restant autorisées même lorsque l'entreprise est en lecture seule. */
    public static function estAutoriseeEnLectureSeule(string $action): bool
    {
        return str_starts_with($action, 'auth.')
            || str_starts_with($action, 'abonnement.')
            || str_starts_with($action, 'push.')
            || $action === 'notifications.lire'
            || $action === 'entreprise.update';
    }
}
