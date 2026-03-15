import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/references',
      name: 'references',
      component: () => import('../views/ReferencesView.vue'),
    },
    // ── Niveau 1 ────────────────────────────────────────────────────────────
    { path: '/exercices/01-compteur', component: () => import('../views/exercises/Ex01Compteur.vue') },
    { path: '/exercices/02-liste-taches', component: () => import('../views/exercises/Ex02ListeTaches.vue') },
    { path: '/exercices/03-filtres-recherche', component: () => import('../views/exercises/Ex03FiltresRecherche.vue') },
    { path: '/exercices/04-formulaire-inscription', component: () => import('../views/exercises/Ex04FormulaireInscription.vue') },
    // ── Niveau 2 ────────────────────────────────────────────────────────────
    { path: '/exercices/05-carte-produit', component: () => import('../views/exercises/Ex05CarteProduit.vue') },
    { path: '/exercices/06-notation', component: () => import('../views/exercises/Ex06Notation.vue') },
    { path: '/exercices/07-modale', component: () => import('../views/exercises/Ex07Modale.vue') },
    { path: '/exercices/08-accordeon', component: () => import('../views/exercises/Ex08Accordeon.vue') },
    // ── Niveau 3 ────────────────────────────────────────────────────────────
    { path: '/exercices/09-panier', component: () => import('../views/exercises/Ex09Panier.vue') },
    { path: '/exercices/10-navigation', component: () => import('../views/exercises/Ex10Navigation.vue') },
    { path: '/exercices/11-acces-conditionnel', component: () => import('../views/exercises/Ex11AccesConditionnel.vue') },
    { path: '/exercices/12-theme', component: () => import('../views/exercises/Ex12Theme.vue') },
    // ── Niveau 4 ────────────────────────────────────────────────────────────
    { path: '/exercices/13-liste-api', component: () => import('../views/exercises/Ex13ListeAPI.vue') },
    { path: '/exercices/14-recherche-debounce', component: () => import('../views/exercises/Ex14RechercheDebounce.vue') },
    { path: '/exercices/15-pagination', component: () => import('../views/exercises/Ex15Pagination.vue') },
    { path: '/exercices/16-formulaire-api', component: () => import('../views/exercises/Ex16FormulaireAPI.vue') },
    // ── Niveau 5 ────────────────────────────────────────────────────────────
    { path: '/exercices/17-dashboard-rh', component: () => import('../views/exercises/Ex17DashboardRH.vue') },
    { path: '/exercices/18-reservation', component: () => import('../views/exercises/Ex18Reservation.vue') },
    { path: '/exercices/19-gestion-stock', component: () => import('../views/exercises/Ex19GestionStock.vue') },
    { path: '/exercices/20-facturation', component: () => import('../views/exercises/Ex20Facturation.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
