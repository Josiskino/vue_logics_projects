export const niveaux = [
  {
    id: 1,
    label: 'Fondamentaux',
    couleur: '#3B82F6',
    bg: '#EFF6FF',
    description: 'Les bases de la réactivité Vue.js',
    emoji: '🔵',
  },
  {
    id: 2,
    label: 'Composants',
    couleur: '#10B981',
    bg: '#ECFDF5',
    description: 'Créer et composer des composants',
    emoji: '🟢',
  },
  {
    id: 3,
    label: 'État & Router',
    couleur: '#8B5CF6',
    bg: '#F5F3FF',
    description: "Gestion d'état global et navigation",
    emoji: '🟣',
  },
  {
    id: 4,
    label: 'Async & API',
    couleur: '#F59E0B',
    bg: '#FFFBEB',
    description: 'Communication avec des APIs externes',
    emoji: '🟡',
  },
  {
    id: 5,
    label: 'Logique Métier',
    couleur: '#EF4444',
    bg: '#FEF2F2',
    description: 'Applications réelles et cas complexes',
    emoji: '🔴',
  },
]

export const exercises = [
  // ─── Niveau 1 ───────────────────────────────────────────────────────────────
  {
    id: 1,
    niveau: 1,
    titre: 'Compteur interactif',
    description:
      'Construire un compteur avec des boutons +/- et un statut calculé automatiquement.',
    concepts: ['ref', '@click', 'computed', '{{ }}'],
    route: '/exercices/01-compteur',
  },
  {
    id: 2,
    niveau: 1,
    titre: 'Liste de tâches',
    description:
      'Créer une todo list avec ajout, suppression et marquage des tâches accomplies.',
    concepts: ['v-for', 'v-model', 'v-if', 'méthodes'],
    route: '/exercices/02-liste-taches',
  },
  {
    id: 3,
    niveau: 1,
    titre: 'Filtres & recherche',
    description:
      'Filtrer une liste de produits en temps réel avec une recherche et des catégories.',
    concepts: ['computed', 'watch', 'v-model', 'v-for'],
    route: '/exercices/03-filtres-recherche',
  },
  {
    id: 4,
    niveau: 1,
    titre: "Formulaire d'inscription",
    description:
      'Formulaire complet avec validation de champs, messages d\'erreur et soumission.',
    concepts: ['v-model', 'reactive', 'validation', '@submit'],
    route: '/exercices/04-formulaire-inscription',
  },
  // ─── Niveau 2 ───────────────────────────────────────────────────────────────
  {
    id: 5,
    niveau: 2,
    titre: 'Carte produit',
    description:
      'Créer un composant CarteProduit réutilisable qui reçoit des données via props.',
    concepts: ['defineProps', 'props', ':prop', 'composant enfant'],
    route: '/exercices/05-carte-produit',
  },
  {
    id: 6,
    niveau: 2,
    titre: 'Système de notation',
    description:
      "Composant d'étoiles cliquables qui émet la note sélectionnée au parent.",
    concepts: ['defineEmits', 'emit', 'v-for', 'événements enfant→parent'],
    route: '/exercices/06-notation',
  },
  {
    id: 7,
    niveau: 2,
    titre: 'Modale réutilisable',
    description:
      'Créer une modale générique avec slots pour le titre, le contenu et les actions.',
    concepts: ['slots', 'Teleport', 'v-if', 'composant générique'],
    route: '/exercices/07-modale',
  },
  {
    id: 8,
    niveau: 2,
    titre: 'Accordéon',
    description:
      'Accordéon où les sections communiquent via provide/inject pour fermer les autres.',
    concepts: ['provide', 'inject', 'composants imbriqués', 'Symbol'],
    route: '/exercices/08-accordeon',
  },
  // ─── Niveau 3 ───────────────────────────────────────────────────────────────
  {
    id: 9,
    niveau: 3,
    titre: "Panier d'achat",
    description:
      'Boutique simple avec un panier géré par un store Pinia partagé entre composants.',
    concepts: ['Pinia', 'defineStore', 'getters', 'actions'],
    route: '/exercices/09-panier',
  },
  {
    id: 10,
    niveau: 3,
    titre: 'Navigation multi-pages',
    description:
      "Application avec navigation, paramètres d'URL dynamiques et query strings.",
    concepts: ['useRoute', 'useRouter', 'params', 'query'],
    route: '/exercices/10-navigation',
  },
  {
    id: 11,
    niveau: 3,
    titre: 'Accès conditionnel',
    description:
      'Pages protégées avec un login simulé et des guards de navigation.',
    concepts: ['beforeEach', 'meta', 'navigation guards', 'localStorage'],
    route: '/exercices/11-acces-conditionnel',
  },
  {
    id: 12,
    niveau: 3,
    titre: 'Thème clair/sombre',
    description:
      'Système de thème global avec bascule et persistance via provide/inject.',
    concepts: ['provide', 'inject', 'CSS variables', 'localStorage'],
    route: '/exercices/12-theme',
  },
  // ─── Niveau 4 ───────────────────────────────────────────────────────────────
  {
    id: 13,
    niveau: 4,
    titre: "Liste depuis une API",
    description:
      "Charger et afficher une liste d'utilisateurs depuis une API publique avec états loading/erreur.",
    concepts: ['fetch', 'onMounted', 'ref', 'loading/error states'],
    route: '/exercices/13-liste-api',
  },
  {
    id: 14,
    niveau: 4,
    titre: 'Recherche avec debounce',
    description:
      'Recherche en temps réel avec délai pour limiter les appels API.',
    concepts: ['watch', 'watchEffect', 'debounce', 'async/await'],
    route: '/exercices/14-recherche-debounce',
  },
  {
    id: 15,
    niveau: 4,
    titre: 'Liste paginée',
    description:
      'Afficher une liste avec pagination côté client et navigation entre pages.',
    concepts: ['computed', 'pagination', 'watch', 'slice'],
    route: '/exercices/15-pagination',
  },
  {
    id: 16,
    niveau: 4,
    titre: 'Formulaire avec API',
    description:
      'Formulaire qui soumet des données à une API avec gestion des états de soumission.',
    concepts: ['POST fetch', 'async/await', 'états de soumission', 'erreurs API'],
    route: '/exercices/16-formulaire-api',
  },
  // ─── Niveau 5 ───────────────────────────────────────────────────────────────
  {
    id: 17,
    niveau: 5,
    titre: 'Dashboard RH',
    description:
      'Tableau de bord employés avec filtres combinés, tri et calculs de statistiques.',
    concepts: ['computed avancé', 'filtres combinés', 'tri', 'statistiques'],
    route: '/exercices/17-dashboard-rh',
  },
  {
    id: 18,
    niveau: 5,
    titre: 'Système de réservation',
    description:
      'Réservation de créneaux avec détection de conflits et validation métier.',
    concepts: ['logique temporelle', 'conflits', 'validation métier'],
    route: '/exercices/18-reservation',
  },
  {
    id: 19,
    niveau: 5,
    titre: 'Gestion de stock',
    description:
      'Système de stock avec alertes de seuil, mouvements et historique des opérations.',
    concepts: ['CRUD', 'alertes seuils', 'historique', 'calculs en cascade'],
    route: '/exercices/19-gestion-stock',
  },
  {
    id: 20,
    niveau: 5,
    titre: 'Application de facturation',
    description:
      'Facturation complète : clients, produits, calcul TVA et récapitulatif de facture.',
    concepts: ['logique métier pure', 'calculs TVA', 'relations de données', 'CRUD'],
    route: '/exercices/20-facturation',
  },
]
