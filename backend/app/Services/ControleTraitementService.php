<?php

namespace App\Services;

use App\Models\ApplicationTraitement;
use App\Models\Alerte;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Service Métier : Gestion et validation des contrôles de traitements phytosanitaires.
 * Isole les règles métier du contrôleur HTTP pour garantir sécurité, testabilité et réutilisabilité.
 */
class ControleTraitementService
{
    /**
     * Valide et enregistre le résultat du contrôle post-traitement selon les règles agronomiques (DAR).
     *
     * @param int|string $applicationId
     * @param array $data ['resultat' => string, 'remarques' => ?string]
     * @return array
     * @throws ValidationException
     */
    public function validerControle(int|string $applicationId, array $data): array
    {
        return DB::transaction(function () use ($applicationId, $data) {
            // 1. Récupération sécurisée avec verrouillage pessimiste
            $application = ApplicationTraitement::with(['culture', 'maladie', 'traitement'])
                ->lockForUpdate()
                ->findOrFail($applicationId);

            // 2. Règle Métier & Sécurité : Double vérification du DAR côté backend
            $this->verifierEcheanceDar($application);

            $wasUpdated = (bool) $application->controle_valide;

            // 3. Application des modifications métier
            $application->controle_valide = true;
            $application->resultat = $data['resultat'];
            $application->controle_remarques = $data['remarques'] ?? null;
            $application->save();

            // 4. Règle Métier : Gestion automatique des alertes sanitaires correctives
            $alerteCreee = $this->gererAlerteSanitaire($application, $data);

            return [
                'message' => $wasUpdated 
                    ? 'Résultat du contrôle mis à jour avec succès.' 
                    : 'Contrôle validé avec succès.',
                'application' => $application->load(['culture', 'maladie', 'traitement', 'utilisateur']),
                'alerte_creee' => $alerteCreee,
                'controle_modifie' => $wasUpdated,
            ];
        });
    }

    /**
     * Vérifie si le délai avant récolte (DAR) est bien atteint.
     * Rejette la requête si un utilisateur tente de forcer la validation avant échéance.
     *
     * @throws ValidationException
     */
    public function verifierEcheanceDar(ApplicationTraitement $application): void
    {
        $dar = $application->traitement?->delai_avant_recolte ?: 7;
        $dateApplication = Carbon::parse($application->date_application);
        $dateEcheance = $dateApplication->copy()->addDays($dar);

        // Si la date d'échéance est dans le futur par rapport à l'heure du serveur
        if ($dateEcheance->isFuture()) {
            $joursRestants = Carbon::today()->diffInDays($dateEcheance, false);
            throw ValidationException::withMessages([
                'dar' => [
                    "Règle de sécurité agronomique non respectée : Le Délai Avant Récolte (DAR de {$dar} jours) est encore en cours. La validation sera possible le " . $dateEcheance->format('d/m/Y') . " ({$joursRestants} jour(s) restants)."
                ]
            ]);
        }
    }

    /**
     * Crée ou clôture une alerte sanitaire en fonction de l'efficacité du traitement.
     */
    protected function gererAlerteSanitaire(ApplicationTraitement $application, array $data): bool
    {
        $alerteCreee = false;

        if (in_array($data['resultat'], ['inefficace', 'partiel'], true)) {
            // Traitement non concluant : création / mise à jour de l'alerte prioritaire
            $alerte = Alerte::firstOrNew([
                'application_traitement_id' => $application->id,
                'type' => 'Automatique',
            ]);

            $nomTraitement = $application->traitement?->nom ?: 'Traitement';
            $nomCulture = $application->culture?->nom ?: 'Parcelle';

            $alerte->fill([
                'culture_id' => $application->culture_id,
                'maladie_id' => $application->maladie_id,
                'titre' => "Échec du traitement sur {$nomCulture} ({$nomTraitement})",
                'message' => 'Le contrôle agronomique a révélé une persistance du bio-agresseur. Remarque : ' . 
                    ($data['remarques'] ?: 'Traitement inefficace ou partiel. Prévoir un traitement alternatif.') . 
                    ' — Intervention corrective recommandée.',
                'niveau_urgence' => $data['resultat'] === 'inefficace' ? 'critique' : 'eleve',
                'date_alerte' => now()->toDateString(),
                'lue' => false,
                'utilisateur_id' => $application->utilisateur_id ?: 1,
            ]);

            $alerteCreee = !$alerte->exists;
            $alerte->save();
        } else {
            // Traitement efficace : résolution automatique des anciennes alertes liées à cette intervention
            Alerte::where('application_traitement_id', $application->id)
                ->where('type', 'Automatique')
                ->update(['lue' => true]);
        }

        return $alerteCreee;
    }
}
