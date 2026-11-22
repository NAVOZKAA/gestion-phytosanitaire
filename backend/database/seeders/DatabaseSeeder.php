<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Culture;
use App\Models\Maladie;
use App\Models\Traitement;
use App\Models\ApplicationTraitement;
use App\Models\Alerte;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Utilisateurs
        $admin = User::firstOrCreate(
            ['email' => 'admin@agriphyto.com'],
            [
                'name' => 'Mohamed Noureddine',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        $tech = User::firstOrCreate(
            ['email' => 'user@agriphyto.com'],
            [
                'name' => 'Technicien Agricole',
                'password' => Hash::make('user123'),
                'role' => 'user',
            ]
        );

        // 2. Cultures (Parcelles)
        $culturesData = [
            ['nom' => 'Parcelle P-01 - Blé dur', 'type' => 'Céréale', 'superficie' => 28.5],
            ['nom' => 'Parcelle P-02 - Olivier Chemlali', 'type' => 'Arboriculture', 'superficie' => 15.0],
            ['nom' => 'Parcelle P-03 - Tomate de plein champ', 'type' => 'Maraîchage', 'superficie' => 8.2],
            ['nom' => 'Parcelle P-04 - Vigne Muscat', 'type' => 'Viticulture', 'superficie' => 12.0],
            ['nom' => 'Parcelle P-05 - Agrumes Oranger', 'type' => 'Arboriculture', 'superficie' => 22.0],
            ['nom' => 'Parcelle P-06 - Pomme de terre Spunta', 'type' => 'Maraîchage', 'superficie' => 14.3],
            ['nom' => 'Parcelle P-07 - Orge brassicole', 'type' => 'Céréale', 'superficie' => 20.0],
        ];

        $cultures = [];
        foreach ($culturesData as $c) {
            $cultures[] = Culture::firstOrCreate(['nom' => $c['nom']], $c);
        }

        // 3. Maladies & Ravageurs
        $maladiesData = [
            ['nom' => 'Mildiou (Phytophthora infestans)', 'description' => 'Maladie fongique grave affectant feuilles et fruits par temps humide.', 'symptomes' => 'Taches brunes bordées de feutrage blanc sur face inférieure.'],
            ['nom' => 'Oïdium (Erysiphe necator)', 'description' => 'Champignon poudreux proliférant sur jeunes pousses et grappes.', 'symptomes' => 'Feutrage blanc-grisâtre poudreux sur les feuilles.'],
            ['nom' => 'Puceron vert (Myzus persicae)', 'description' => 'Insecte piqueur-suceur vecteur de virus végétaux.', 'symptomes' => 'Crispation des feuilles, miellat et fumagine.'],
            ['nom' => 'Mouche de l\'olive (Bactrocera oleae)', 'description' => 'Ravageur clé de l\'olivier causant la chute précoce des fruits.', 'symptomes' => 'Piqûres de ponte et galeries larvaires dans les olives.'],
            ['nom' => 'Rouille brune (Puccinia recondita)', 'description' => 'Parasite des céréales diminuant fortement le rendement en grains.', 'symptomes' => 'Pustules circulaires brun-orangé sur les feuilles.'],
        ];

        $maladies = [];
        foreach ($maladiesData as $m) {
            $maladies[] = Maladie::firstOrCreate(['nom' => $m['nom']], $m);
        }

        // 4. Traitements
        $traitementsData = [
            ['nom' => 'Cuprofix Ultra 30', 'produit' => 'Sulfate de cuivre tribasique', 'dosage' => '2.5 kg/ha', 'description' => 'Fongicide de contact préventif à large spectre.'],
            ['nom' => 'Karate Zeon', 'produit' => 'Lambda-cyhalothrine', 'dosage' => '150 ml/ha', 'description' => 'Insecticide pyréthrinoïde à action rapide par contact et ingestion.'],
            ['nom' => 'Score 250 EC', 'produit' => 'Difénoconazole', 'dosage' => '0.4 L/ha', 'description' => 'Fongicide systémique préventif et curatif contre oïdium et tavelure.'],
            ['nom' => 'Decis Trap', 'produit' => 'Deltaméthrine piégeage', 'dosage' => '50 pièges/ha', 'description' => 'Solution de piégeage massif écologique pour mouche de l\'olive.'],
            ['nom' => 'Amistar Top', 'produit' => 'Azoxystrobine + Difénoconazole', 'dosage' => '0.8 L/ha', 'description' => 'Fongicide complet à haute rémanence pour céréales et maraîchage.'],
        ];

        $traitements = [];
        foreach ($traitementsData as $t) {
            $traitements[] = Traitement::firstOrCreate(['nom' => $t['nom']], $t);
        }

        // 5. Applications Réelles (Historique complet sur 6 mois pour le graphique)
        $applicationsData = [
            // Novembre 2026 (3)
            [
                'culture_id' => $cultures[0]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-11-20',
                'date_suivi' => '2026-11-22',
                'observations' => 'Application par temps calme, hygrométrie 65%, vent 5 km/h.',
                'resultat' => 'Conforme - Stoppage de la rouille',
            ],
            [
                'culture_id' => $cultures[1]->id,
                'maladie_id' => $maladies[3]->id,
                'traitement_id' => $traitements[3]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-11-18',
                'date_suivi' => '2026-11-23',
                'observations' => 'Installation des pièges pour la campagne d\'automne.',
                'resultat' => 'Conforme - Suivi piégeage actif',
            ],
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-11-05',
                'date_suivi' => '2026-11-12',
                'observations' => 'Traitement préventif suite aux pluies d\'orage.',
                'resultat' => 'Conforme - Aucune nécrose',
            ],

            // Octobre 2026 (4)
            [
                'culture_id' => $cultures[3]->id,
                'maladie_id' => $maladies[1]->id,
                'traitement_id' => $traitements[2]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-10-28',
                'date_suivi' => '2026-11-04',
                'observations' => 'Pulvérisation bilatérale sur feuillage.',
                'resultat' => 'Conforme - Feuillage sain',
            ],
            [
                'culture_id' => $cultures[4]->id,
                'maladie_id' => $maladies[2]->id,
                'traitement_id' => $traitements[1]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-10-18',
                'date_suivi' => '2026-10-25',
                'observations' => 'Ciblage des jeunes pousses.',
                'resultat' => 'Conforme - Éradication pucerons',
            ],
            [
                'culture_id' => $cultures[5]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-10-10',
                'date_suivi' => '2026-10-17',
                'observations' => 'Application préventive après irrigation.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[6]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-10-02',
                'date_suivi' => '2026-10-09',
                'observations' => 'Traitement de démarrage parcelle orge.',
                'resultat' => 'Conforme',
            ],

            // Septembre 2026 (4)
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-09-22',
                'date_suivi' => '2026-09-29',
                'observations' => 'Protection floraison tomate.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[1]->id,
                'maladie_id' => $maladies[3]->id,
                'traitement_id' => $traitements[3]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-09-15',
                'date_suivi' => '2026-09-22',
                'observations' => 'Contrôle mouche olive avant véraison.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[3]->id,
                'maladie_id' => $maladies[1]->id,
                'traitement_id' => $traitements[2]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-09-08',
                'date_suivi' => '2026-09-15',
                'observations' => 'Nettoyage grappes avant vendange.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[4]->id,
                'maladie_id' => $maladies[2]->id,
                'traitement_id' => $traitements[1]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-09-01',
                'date_suivi' => '2026-09-08',
                'observations' => 'Passage préventif agrumes.',
                'resultat' => 'Conforme',
            ],

            // Août 2026 (8 - Pic estival comme la maquette)
            [
                'culture_id' => $cultures[0]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-08-28',
                'date_suivi' => '2026-09-04',
                'observations' => 'Traitement post-moisson.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-08-24',
                'date_suivi' => '2026-08-31',
                'observations' => 'Plein rendement tomate.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[3]->id,
                'maladie_id' => $maladies[1]->id,
                'traitement_id' => $traitements[2]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-08-20',
                'date_suivi' => '2026-08-27',
                'observations' => 'Protection véraison vigne.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[1]->id,
                'maladie_id' => $maladies[3]->id,
                'traitement_id' => $traitements[3]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-08-15',
                'date_suivi' => '2026-08-22',
                'observations' => 'Vérification pièges mouche.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[4]->id,
                'maladie_id' => $maladies[2]->id,
                'traitement_id' => $traitements[1]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-08-11',
                'date_suivi' => '2026-08-18',
                'observations' => 'Lutte contre invasion de pucerons.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[5]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-08-08',
                'date_suivi' => '2026-08-15',
                'observations' => 'Parcelle pomme de terre.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[6]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-08-04',
                'date_suivi' => '2026-08-11',
                'observations' => 'Suivi récolte orge.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[2]->id,
                'traitement_id' => $traitements[1]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-08-01',
                'date_suivi' => '2026-08-08',
                'observations' => 'Lutte anti-vecteurs.',
                'resultat' => 'Conforme',
            ],

            // Juillet 2026 (4)
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-07-25',
                'date_suivi' => '2026-08-01',
                'observations' => 'Traitement pré-canicule.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[3]->id,
                'maladie_id' => $maladies[1]->id,
                'traitement_id' => $traitements[2]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-07-16',
                'date_suivi' => '2026-07-23',
                'observations' => 'Passage poudreux vigne.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[1]->id,
                'maladie_id' => $maladies[3]->id,
                'traitement_id' => $traitements[3]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-07-10',
                'date_suivi' => '2026-07-17',
                'observations' => 'Installation des diffuseurs.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[4]->id,
                'maladie_id' => $maladies[2]->id,
                'traitement_id' => $traitements[1]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-07-02',
                'date_suivi' => '2026-07-09',
                'observations' => 'Nettoyage des pousses.',
                'resultat' => 'Conforme',
            ],

            // Juin 2026 (5)
            [
                'culture_id' => $cultures[0]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-06-25',
                'date_suivi' => '2026-07-02',
                'observations' => 'Protection épiaison blé.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[3]->id,
                'maladie_id' => $maladies[1]->id,
                'traitement_id' => $traitements[2]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-06-18',
                'date_suivi' => '2026-06-25',
                'observations' => 'Traitement post-floraison vigne.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[2]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-06-12',
                'date_suivi' => '2026-06-19',
                'observations' => 'Développement végétatif tomate.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[5]->id,
                'maladie_id' => $maladies[0]->id,
                'traitement_id' => $traitements[0]->id,
                'utilisateur_id' => $tech->id,
                'date_application' => '2026-06-05',
                'date_suivi' => '2026-06-12',
                'observations' => 'Buttage pomme de terre.',
                'resultat' => 'Conforme',
            ],
            [
                'culture_id' => $cultures[6]->id,
                'maladie_id' => $maladies[4]->id,
                'traitement_id' => $traitements[4]->id,
                'utilisateur_id' => $admin->id,
                'date_application' => '2026-06-01',
                'date_suivi' => '2026-06-08',
                'observations' => 'Passage régulateur orge.',
                'resultat' => 'Conforme',
            ],
        ];

        foreach ($applicationsData as $app) {
            ApplicationTraitement::firstOrCreate(
                [
                    'culture_id' => $app['culture_id'],
                    'date_application' => $app['date_application'],
                    'traitement_id' => $app['traitement_id'],
                ],
                $app
            );
        }

        // 6. Alertes Sanitaires Réelles associées à culture et maladie
        $alertesData = [
            [
                'culture_id' => $cultures[2]->id, // Tomate
                'maladie_id' => $maladies[0]->id, // Mildiou
                'titre' => 'Alerte Risque Mildiou Détecté',
                'message' => 'Humidité relative supérieure à 85% combinée à 18°C. Risque élevé de germination des spores sur tomates et maraîchage.',
                'type' => 'Automatique',
                'niveau_urgence' => 'eleve',
                'date_alerte' => '2026-11-21',
                'lue' => false,
                'utilisateur_id' => $admin->id,
            ],
            [
                'culture_id' => $cultures[1]->id, // Olivier
                'maladie_id' => $maladies[3]->id, // Mouche olive
                'titre' => 'Piégeage Mouche de l\'Olivier',
                'message' => 'Seuil d\'intervention atteint : 3 femelles fertiles capturées par piège dans le secteur P-02.',
                'type' => 'Manuelle',
                'niveau_urgence' => 'critique',
                'date_alerte' => '2026-11-19',
                'lue' => false,
                'utilisateur_id' => $tech->id,
            ],
            [
                'culture_id' => $cultures[4]->id, // Agrumes
                'maladie_id' => $maladies[2]->id, // Puceron
                'titre' => 'Surveillance Pucerons Jeunes Pousses',
                'message' => 'Détection précoce de foyers sur agrumes. Surveillance rapprochée recommandée avant floraison.',
                'type' => 'Manuelle',
                'niveau_urgence' => 'faible',
                'date_alerte' => '2026-11-10',
                'lue' => true,
                'utilisateur_id' => $tech->id,
            ],
        ];

        foreach ($alertesData as $alt) {
            Alerte::updateOrCreate(
                ['titre' => $alt['titre']],
                $alt
            );
        }
    }
}
