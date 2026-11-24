<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alerte;
use App\Models\ApplicationTraitement;
use App\Models\Culture;
use App\Models\Maladie;
use App\Models\Traitement;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = Carbon::today();

        $totalCultures = Culture::count();
        $totalSurface = round((float) Culture::sum('superficie'), 1);
        $totalApplications = ApplicationTraitement::count();
        $totalMaladies = Maladie::count();
        $totalTraitements = Traitement::count();
        $totalAlertes = Alerte::count();
        $alertesActives = Alerte::where('lue', false)->count();

        // 6 derniers mois avec comptage réel
        $frenchMonths = [
            1 => 'Jan', 2 => 'Fév', 3 => 'Mar', 4 => 'Avr',
            5 => 'Mai', 6 => 'Juin', 7 => 'Juil', 8 => 'Août',
            9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Déc'
        ];

        $chartData = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthDate = $today->copy()->subMonths($i);
            $yearMonth = $monthDate->format('Y-m');
            $monthNum = (int) $monthDate->format('n');

            $appCount = ApplicationTraitement::whereYear('date_application', $monthDate->year)
                ->whereMonth('date_application', $monthDate->month)
                ->count();

            $obsCount = ApplicationTraitement::whereYear('date_application', $monthDate->year)
                ->whereMonth('date_application', $monthDate->month)
                ->whereNotNull('observations')
                ->count();

            $chartData[] = [
                'mois_cle' => $yearMonth,
                'label' => $frenchMonths[$monthNum],
                'traitements' => $appCount,
                'observations' => $obsCount,
            ];
        }

        $conformite = $totalCultures > 0
            ? max(85, min(99, 100 - ($alertesActives * 4)))
            : 100;

        // ==========================================
        // GÉNÉRATION DES TÂCHES PRIORITAIRES (TOP 3 STRICT)
        // ==========================================
        $tasks = [];

        // 1. Applications où le contrôle n'est PAS encore validé (priorité aux plus urgentes)
        $applicationsAControler = ApplicationTraitement::with(['culture', 'traitement', 'maladie'])
            ->where('controle_valide', false)
            ->orderBy('date_application', 'desc')
            ->limit(3)
            ->get();

        foreach ($applicationsAControler as $app) {
            $appDate = Carbon::parse($app->date_application);
            $dar = $app->traitement ? ($app->traitement->delai_avant_recolte ?: 7) : 7;
            $echeanceDate = $appDate->copy()->addDays($dar);

            $diffJours = $today->diffInDays($echeanceDate, false);

            if ($diffJours === 0) {
                $timeLabel = "Aujourd'hui";
                $timeClass = "today";
            } elseif ($diffJours === 1) {
                $timeLabel = "Demain";
                $timeClass = "tomorrow";
            } elseif ($diffJours > 1) {
                $timeLabel = "Dans " . $diffJours . "j (DAR)";
                $timeClass = "upcoming";
            } else {
                $timeLabel = "DAR échu (À valider)";
                $timeClass = "today";
            }

            $tasks[] = [
                'id' => 'controle-' . $app->id,
                'application_id' => $app->id,
                'titre' => 'Contrôle DAR (' . ($app->traitement ? $app->traitement->nom : 'Traitement') . ')',
                'description' => ($app->culture ? $app->culture->nom : 'Parcelle') . ' — DAR ' . $dar . ' jours',
                'time_label' => $timeLabel,
                'time_class' => $timeClass,
                'type' => 'spray',
                // A DAR control can only be signed off once its deadline is reached.
                'is_controllable' => $diffJours <= 0,
                'link' => '/applications?focus=' . $app->id,
            ];
        }

        // 2. Alertes actives les plus urgentes
        $activeAlerts = Alerte::with(['culture', 'maladie', 'utilisateur'])
            ->where('lue', false)
            ->orderByDesc('date_alerte')
            ->limit(1)
            ->get();

        foreach ($activeAlerts as $alt) {
            $timeLabel = "Aujourd'hui";
            $timeClass = "today";

            if ($alt->niveau_urgence === 'eleve') {
                $timeLabel = "Demain";
                $timeClass = "tomorrow";
            } elseif ($alt->niveau_urgence === 'faible') {
                $timeLabel = "Cette semaine";
                $timeClass = "upcoming";
            }

            $tasks[] = [
                'id' => 'alerte-' . $alt->id,
                'alerte_id' => $alt->id,
                'titre' => 'Inspection (' . ($alt->maladie ? $alt->maladie->nom : $alt->titre) . ')',
                'description' => ($alt->culture ? $alt->culture->nom : 'Parcelle') . ' — ' . $alt->message,
                'time_label' => $timeLabel,
                'time_class' => $timeClass,
                'type' => 'leaf',
                'is_controllable' => false,
                'link' => '/alertes',
            ];
        }

        // Si moins de 3 tâches, ajouter le rappel de registre mensuel
        if (count($tasks) < 3) {
            $tasks[] = [
                'id' => 'admin-report',
                'titre' => 'Générer le registre phytosanitaire',
                'description' => 'Registre officiel mensuel des interventions',
                'time_label' => 'Fin de mois',
                'time_class' => 'report',
                'type' => 'report',
                'is_controllable' => false,
                'link' => '/historiques',
            ];
        }

        // Limiter strictement à un TOP 3 des priorités absolues
        $tasks = array_slice($tasks, 0, 3);

        // Dernières applications
        $recentApplications = ApplicationTraitement::with([
            'culture',
            'maladie',
            'traitement',
            'utilisateur'
        ])
            ->orderByDesc('date_application')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        // Dernières alertes
        $recentAlertes = Alerte::with(['culture', 'maladie', 'utilisateur'])
            ->orderByDesc('date_alerte')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return response()->json([
            'total_cultures' => $totalCultures,
            'total_surface' => $totalSurface,
            'total_maladies' => $totalMaladies,
            'total_traitements' => $totalTraitements,
            'total_applications' => $totalApplications,
            'total_alertes' => $totalAlertes,
            'alertes_actives' => $alertesActives,
            'conformite_phyto' => $conformite,
            'chart_data' => $chartData,
            'tasks' => array_slice($tasks, 0, 3), // Toujours maximum 3 tâches affichées
            'recent_applications' => $recentApplications,
            'recent_alertes' => $recentAlertes,
        ]);
    }
}
