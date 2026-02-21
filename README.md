<div align="center">

<img src="https://img.shields.io/badge/GestionImmo-Plateforme%20Locative-1d4ed8?style=for-the-badge&logo=building&logoColor=white" alt="GestionImmo" />

# 🏢 GestionImmo — Rental Management Platform

### Centre de commande immobilier locatif · Mobile-First · SaaS-Ready

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io)
[![NextAuth.js](https://img.shields.io/badge/NextAuth.js-v5-purple?style=flat-square&logo=auth0&logoColor=white)](https://next-auth.js.org)
[![Recharts](https://img.shields.io/badge/Recharts-2.13-22c55e?style=flat-square&logo=chartdotjs&logoColor=white)](https://recharts.org)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Build](https://img.shields.io/badge/Build-Passing-brightgreen?style=flat-square&logo=checkmarx&logoColor=white)]()
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-blue?style=flat-square&logo=github&logoColor=white)]()
[![Mobile First](https://img.shields.io/badge/Mobile-First-orange?style=flat-square&logo=apple&logoColor=white)]()

</div>

---

## 📋 Table des matières

- [Vision produit](#-vision-produit)
- [Fonctionnalités](#-fonctionnalités)
- [Métriques & Calculs](#-métriques--calculs-financiers)
- [Stack technique](#-stack-technique)
- [Architecture](#-architecture)
- [Installation](#-installation-rapide)
- [Structure du projet](#-structure-du-projet)
- [API Reference](#-api-reference)
- [Base de données](#-schéma-base-de-données)
- [UX Mobile](#-ux-mobile-first)
- [Roadmap](#-roadmap)
- [Auteurs](#-auteurs)

---

## 🎯 Vision produit

**GestionImmo** est une plateforme web SaaS de gestion immobilière locative conçue pour les propriétaires et investisseurs gérant **2 à 200+ unités**. Elle centralise le suivi des loyers, l'analyse de rentabilité, la gestion de maintenance et les projections de trésorerie dans une interface **mobile-first** intuitive.

<div align="center">

| 🏠 Cible | 📊 Capacité | 🌐 Déploiement |
|----------|------------|----------------|
| Propriétaires individuels | 1 → 200+ unités | Vercel + NeonDB |
| Investisseurs multi-immeubles | Calculs temps réel | SQLite local dev |
| Gestionnaires immobiliers | Exportations PDF/CSV | Multi-tenant ready |

</div>

---

## ✨ Fonctionnalités

### 📊 Dashboard Central

![Dashboard](https://img.shields.io/badge/KPIs-4%20indicateurs%20temps%20réel-3b82f6?style=flat-square)
![Charts](https://img.shields.io/badge/Graphiques-Recharts%20Area%20%2F%20Bar-10b981?style=flat-square)
![Alerts](https://img.shields.io/badge/Alertes-Urgences%20prioritisées-ef4444?style=flat-square)

- **4 KPI cards** : Cashflow mensuel · Loyers en retard · Taux d'occupation · Dépenses
- **Graphique cashflow** : Projection 12 mois avec courbes revenus/cashflow
- **Vue urgences** : Retards, baux expirants et tickets ouverts en priorité
- **FAB mobile** : Bouton flottant "+ Ajouter Paiement" toujours accessible

### 🏢 MODULE A — Structure Portefeuille

![Hierarchy](https://img.shields.io/badge/Hiérarchie-5%20niveaux-8b5cf6?style=flat-square)
![CRUD](https://img.shields.io/badge/CRUD-Complet-green?style=flat-square)

```
Organisation → Portefeuille → Immeuble → Unité → Locataire → Bail
```

- CRUD complet sur propriétés, unités et portefeuilles
- Vue détaillée par immeuble avec drill-down sur les unités
- Métriques financières par immeuble (Cap Rate, NOI, Cashflow)

### 💳 MODULE B — Gestion des Loyers

![Statuts](https://img.shields.io/badge/Statuts-5%20états-f59e0b?style=flat-square)
![Alertes](https://img.shields.io/badge/Alertes-J--3%20%2F%20J%2B5%20%2F%20J%2B30-ef4444?style=flat-square)
![Partiel](https://img.shields.io/badge/Paiements%20partiels-Supportés-orange?style=flat-square)

| Statut | Description | Couleur |
|--------|-------------|---------|
| `PAID` | Payé à temps | 🟢 Vert |
| `PARTIAL` | Paiement partiel reçu | 🟠 Orange |
| `PENDING` | En attente d'échéance | 🔵 Bleu |
| `LATE` | En retard (J+5) | 🟡 Jaune |
| `UNPAID` | Impayé prolongé (J+30) | 🔴 Rouge |

**Système d'alertes automatique :**
- ⏰ **J-3** avant échéance → notification préventive
- ⚠️ **J+5** de retard → alerte modérée
- 🚨 **J+30** sans paiement → alerte critique

### 📈 MODULE C — Calculs Financiers Avancés

![NOI](https://img.shields.io/badge/NOI-Calculé%20automatiquement-10b981?style=flat-square)
![CapRate](https://img.shields.io/badge/Cap%20Rate-Temps%20réel-3b82f6?style=flat-square)
![CashOnCash](https://img.shields.io/badge/Cash--on--Cash-Intégré-8b5cf6?style=flat-square)

```typescript
// lib/financial.ts — Formules certifiées
Revenu Brut       = Σ loyers perçus
Dépenses Opérat.  = Taxes + Assurance + Maintenance + Gestion
NOI               = Revenu Brut - Dépenses Opérationnelles
Cashflow          = NOI - Service dette (hypothèques)
Cap Rate          = (NOI / Valeur Immeuble) × 100
Cash-on-Cash      = (Cashflow / Mise de fonds) × 100
Taux Occupation   = (Unités louées / Total unités) × 100
Perte Vacance     = Unités vacantes × Loyer moyen
```

**Vues disponibles :**
- Calculs mensuels temps réel
- Annualisations automatiques
- Projections 12 mois glissants

### 🔧 MODULE D — Gestion Maintenance

![Priorités](https://img.shields.io/badge/Priorités-4%20niveaux-f59e0b?style=flat-square)
![Coûts](https://img.shields.io/badge/Coûts-Estimé%20vs%20Réel-blue?style=flat-square)
![Fournisseurs](https://img.shields.io/badge/Fournisseurs-Intégrés-gray?style=flat-square)

| Priorité | Couleur | Usage |
|----------|---------|-------|
| `URGENT` | 🔴 Rouge | Sécurité, urgence immédiate |
| `HIGH` | 🟠 Orange | Impact confort locataire |
| `MEDIUM` | 🟡 Jaune | Maintenance courante |
| `LOW` | ⚪ Gris | Amélioration planifiée |

- Suivi coûts estimés vs réels
- Assignation fournisseurs
- Ratios coût maintenance / revenu par immeuble
- Historique complet par unité

### 📄 MODULE E — Gestion des Baux

![Alertes](https://img.shields.io/badge/Alertes-90%20%2F%2060%20%2F%2030%20jours-ef4444?style=flat-square)
![Dépôt](https://img.shields.io/badge/Dépôt%20de%20garantie-Suivi-green?style=flat-square)
![Indexation](https://img.shields.io/badge/Indexation-Configurable-blue?style=flat-square)

- Alertes d'expiration à **90**, **60** et **30 jours**
- Suivi des dépôts de garantie
- Gestion de l'indexation annuelle (%)
- Renouvellement automatique configurable
- Upload de documents PDF

### 💰 MODULE F — Projection Trésorerie

![12 mois](https://img.shields.io/badge/Projection-12%20mois%20glissants-10b981?style=flat-square)
![Simulation](https://img.shields.io/badge/Simulation-Hausse%20loyer%20%2B%20vacance-3b82f6?style=flat-square)
![Interactive](https://img.shields.io/badge/Sliders-Interactifs-8b5cf6?style=flat-square)

- Projection cashflow mensuelle sur 12 mois
- **Simulation hausse de loyer** : slider 0% → 20%
- **Simulation vacance** : slider 0% → 50%
- Graphique interactif BarChart avec ligne zéro de référence
- Résumé : loyers totaux, dépenses, service de dette, taux d'occupation

### 🎯 MODULE G — Score Risque Locataire

![Score](https://img.shields.io/badge/Score-0%20à%20100-3b82f6?style=flat-square)
![Algo](https://img.shields.io/badge/Algorithme-Propriétaire-8b5cf6?style=flat-square)

```typescript
// lib/risk-score.ts — Formule CLAUDE.md
Score = 100 - (retards × 10) - (paiements partiels × 5)
```

| Score | Niveau | Indicateur |
|-------|--------|-----------|
| 80 – 100 | Faible risque | 🟢 |
| 50 – 79 | Risque modéré | 🟡 |
| 0 – 49 | Risque élevé | 🔴 |

- Calcul automatique basé sur l'historique de paiements
- Badge coloré affiché sur chaque fiche locataire
- Prise en compte des incidents de maintenance

---

## 📐 Métriques & Calculs Financiers

<div align="center">

| Indicateur | Formule | Fréquence |
|------------|---------|-----------|
| **Revenu Brut** | Σ loyers perçus | Mensuelle |
| **NOI** | Revenus - Dépenses opérationnelles | Mensuelle |
| **Cashflow** | NOI - Service dette | Mensuelle |
| **Cap Rate** | (NOI / Valeur immeuble) × 100 | Temps réel |
| **Cash-on-Cash** | (Cashflow / Mise de fonds) × 100 | Temps réel |
| **Taux d'occupation** | (Unités louées / Total) × 100 | Temps réel |
| **Perte vacance** | Unités vacantes × Loyer moyen | Mensuelle |

</div>

---

## 🛠 Stack Technique

<div align="center">

| Couche | Technologie | Version |
|--------|-------------|---------|
| ![Next.js](https://img.shields.io/badge/-Next.js-000?logo=nextdotjs) | Framework Full-Stack | 14.2.18 |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?logo=typescript&logoColor=white) | Typage statique | 5.x |
| ![Tailwind](https://img.shields.io/badge/-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white) | Styling utilitaire | 3.4 |
| ![Prisma](https://img.shields.io/badge/-Prisma-2D3748?logo=prisma) | ORM + migrations | 5.22 |
| ![SQLite](https://img.shields.io/badge/-SQLite-003B57?logo=sqlite&logoColor=white) | DB locale dev | 3.x |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?logo=postgresql&logoColor=white) | DB production | NeonDB |
| ![NextAuth](https://img.shields.io/badge/-NextAuth.js-purple?logo=auth0&logoColor=white) | Authentification JWT | v5 beta |
| ![Recharts](https://img.shields.io/badge/-Recharts-22c55e?logo=chartdotjs&logoColor=white) | Visualisation données | 2.13 |
| ![Lucide](https://img.shields.io/badge/-Lucide%20React-f97316?logo=figma&logoColor=white) | Icônes | 0.460 |
| ![Vercel](https://img.shields.io/badge/-Vercel-000?logo=vercel) | Hébergement | — |

</div>

---

## 🏗 Architecture

```
rental-management/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx          ← Connexion JWT
│   ├── (dashboard)/
│   │   ├── layout.tsx              ← Bottom nav mobile + Sidebar desktop
│   │   ├── page.tsx                ← Dashboard KPIs + Urgences
│   │   ├── properties/
│   │   │   ├── page.tsx            ← Liste immeubles
│   │   │   └── [id]/page.tsx       ← Détail immeuble + métriques
│   │   ├── tenants/page.tsx        ← Locataires + score risque
│   │   ├── leases/page.tsx         ← Baux + alertes expiration
│   │   ├── payments/page.tsx       ← Loyers + filtres + FAB
│   │   ├── maintenance/page.tsx    ← Tickets maintenance
│   │   ├── cashflow/page.tsx       ← Projection + simulations
│   │   └── reports/page.tsx        ← Rapports + export CSV
│   └── api/
│       ├── auth/[...nextauth]/     ← NextAuth handlers
│       ├── dashboard/              ← KPIs agrégés
│       ├── properties/ + [id]/     ← CRUD immeubles
│       ├── units/ + [id]/          ← CRUD unités
│       ├── tenants/ + [id]/        ← CRUD locataires
│       ├── leases/ + [id]/         ← CRUD baux
│       ├── payments/ + [id]/       ← CRUD paiements
│       ├── maintenance/ + [id]/    ← CRUD tickets
│       ├── cashflow/               ← Projections 12 mois
│       ├── alerts/                 ← Système d'alertes auto
│       └── reports/                ← Rapports mensuels/annuels
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx           ← Navigation mobile (5 items)
│   │   └── Sidebar.tsx             ← Sidebar desktop (dark theme)
│   ├── dashboard/
│   │   └── CashflowChart.tsx       ← AreaChart Recharts
│   ├── properties/
│   │   └── AddPropertyModal.tsx    ← Modal bottom-sheet mobile
│   ├── tenants/
│   │   └── RiskScoreBadge.tsx      ← Badge score risque coloré
│   └── ui/
│       ├── button.tsx              ← shadcn Button
│       └── badge.tsx               ← shadcn Badge
├── lib/
│   ├── prisma.ts                   ← Singleton client Prisma
│   ├── auth.ts                     ← NextAuth config (bcryptjs)
│   ├── auth.config.ts              ← Config Edge Runtime (middleware)
│   ├── financial.ts                ← Toutes les formules financières
│   ├── risk-score.ts               ← Score risque locataire
│   └── utils.ts                    ← cn() helper
├── prisma/
│   ├── schema.prisma               ← 13 tables SQLite/PostgreSQL
│   └── seed.ts                     ← Données de démonstration
└── middleware.ts                   ← Protection routes JWT
```

---

## 🚀 Installation Rapide

### Prérequis

![Node](https://img.shields.io/badge/Node.js-≥18.0-339933?style=flat-square&logo=nodedotjs)
![npm](https://img.shields.io/badge/npm-≥9.0-CB3837?style=flat-square&logo=npm)

### 1. Cloner le projet

```bash
git clone https://github.com/simonpierreboucher02/rental-management.git
cd rental-management
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

```bash
cp .env.example .env
```

```env
# .env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="votre-secret-tres-long-et-securise"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Initialiser la base de données

```bash
npm run db:push    # Créer les tables
npm run db:seed    # Charger les données de démo
```

### 5. Lancer le serveur

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

**Compte démo :** `admin@rental.com` / `password123`

---

## 📡 API Reference

### Authentification

Toutes les routes API requièrent une session JWT valide.

```http
POST /api/auth/signin    ← Connexion
POST /api/auth/signout   ← Déconnexion
GET  /api/auth/session   ← Session courante
```

### Dashboard

```http
GET /api/dashboard
```

**Réponse :**
```json
{
  "kpis": {
    "cashflow": 2450,
    "noi": 8340,
    "monthlyRevenue": 11250,
    "monthlyExpenses": 2910,
    "latePaymentsCount": 1,
    "occupancyRate": 85.7,
    "totalUnits": 7,
    "occupiedUnits": 6
  },
  "alerts": [...],
  "urgencies": {
    "latePayments": [...],
    "expiringLeases": [...],
    "openTickets": [...]
  }
}
```

### Immeubles

```http
GET    /api/properties           ← Liste toutes les propriétés
POST   /api/properties           ← Créer une propriété
GET    /api/properties/:id       ← Détail propriété + unités
PUT    /api/properties/:id       ← Modifier propriété
DELETE /api/properties/:id       ← Supprimer propriété
```

### Unités

```http
GET    /api/units?propertyId=xxx ← Unités d'un immeuble
POST   /api/units                ← Créer une unité
GET    /api/units/:id            ← Détail unité
PUT    /api/units/:id            ← Modifier unité
DELETE /api/units/:id            ← Supprimer unité
```

### Locataires

```http
GET    /api/tenants              ← Liste locataires + score risque
POST   /api/tenants              ← Créer locataire
GET    /api/tenants/:id          ← Profil complet + historique
PUT    /api/tenants/:id          ← Modifier locataire
DELETE /api/tenants/:id          ← Supprimer locataire
```

### Baux

```http
GET    /api/leases               ← Liste baux (triés par expiration)
POST   /api/leases               ← Créer bail (auto: unit → OCCUPIED)
GET    /api/leases/:id           ← Détail bail + paiements
PUT    /api/leases/:id           ← Modifier bail
DELETE /api/leases/:id           ← Supprimer bail
```

### Paiements

```http
GET    /api/payments             ← Tous les paiements
GET    /api/payments?status=LATE ← Filtrer par statut
GET    /api/payments?leaseId=xxx ← Par bail
POST   /api/payments             ← Enregistrer paiement
PUT    /api/payments/:id         ← Modifier paiement
DELETE /api/payments/:id         ← Supprimer paiement
```

**Statuts disponibles :** `PAID` · `PARTIAL` · `PENDING` · `LATE` · `UNPAID`

### Maintenance

```http
GET    /api/maintenance                    ← Tous les tickets
GET    /api/maintenance?status=OPEN        ← Par statut
GET    /api/maintenance?unitId=xxx         ← Par unité
POST   /api/maintenance                    ← Créer ticket
PUT    /api/maintenance/:id                ← Mettre à jour statut
DELETE /api/maintenance/:id                ← Supprimer ticket
```

### Trésorerie

```http
GET /api/cashflow                          ← Projection par défaut
GET /api/cashflow?rentIncrease=5           ← Simulation +5% loyer
GET /api/cashflow?vacancySim=20            ← Simulation 20% vacance
GET /api/cashflow?propertyId=xxx           ← Par immeuble
```

### Alertes

```http
GET /api/alerts                            ← Toutes alertes non lues (auto-génère)
PUT /api/alerts                            ← Marquer alerte comme lue
```

### Rapports

```http
GET /api/reports?type=monthly&year=2026&month=2   ← Rapport mensuel
GET /api/reports?type=annual&year=2025            ← Rapport annuel
```

---

## 🗄 Schéma Base de Données

### Entités et relations

```
User (1) ─────────────── (1) Organization
                               │
                               │ (1-N)
                          Portfolio
                               │
                               │ (1-N)
                          Property ────── Mortgage (1-N)
                         /    │    \───── Expense (1-N)
                        /     │     \──── Document (1-N)
                     Unit     │      ──── Alert (1-N)
                    / (1-N)   │
                   /          │
               Lease ─────────────────── Payment (1-N)
              /    \
         Tenant    Document
                   Alert
```

### Tables principales

| Table | Champs clés | Description |
|-------|-------------|-------------|
| `User` | id, email, password, role | Comptes utilisateurs |
| `Organization` | id, name, userId | Multi-tenant |
| `Portfolio` | id, name, organizationId | Groupement immeubles |
| `Property` | id, name, address, currentValue, downPayment | Immeubles |
| `Unit` | id, unitNumber, bedrooms, baseRent, status | Unités locatives |
| `Tenant` | id, firstName, lastName, email, annualIncome | Locataires |
| `Lease` | id, startDate, endDate, monthlyRent, depositAmount | Baux |
| `Payment` | id, amount, dueDate, paidDate, status | Paiements |
| `Expense` | id, amount, category, date | Dépenses |
| `MaintenanceTicket` | id, title, priority, status, estimatedCost | Tickets |
| `Document` | id, name, fileUrl, category | Documents |
| `Alert` | id, type, severity, title, isRead | Alertes système |
| `Mortgage` | id, lender, monthlyPayment, interestRate | Hypothèques |

### Index critiques

```sql
-- Performances optimisées pour:
@@index([dueDate])       -- Calcul alertes paiements
@@index([status])        -- Filtrage statuts
@@index([propertyId])    -- Requêtes par immeuble
@@index([tenantId])      -- Historique locataire
@@index([endDate])       -- Alertes expiration baux
```

---

## 📱 UX Mobile-First

### Bottom Navigation (Mobile)

```
┌─────────────────────────────────────┐
│  Dashboard | Loyers | Maintenance   │
│  Immeubles | Rapports               │
└─────────────────────────────────────┘
```

### Sidebar Desktop (≥768px)

Navigation latérale sombre avec 8 sections :
Dashboard · Immeubles · Locataires · Baux · Loyers · Maintenance · Trésorerie · Rapports

### FAB — Bouton flottant

```
                    ╔═════════════════╗
                    ║  + Ajouter      ║  ← bottom: 80px (au-dessus bottom nav)
                    ║    Paiement     ║  ← right: 16px
                    ╚═════════════════╝
```

### Modals Bottom-Sheet

Tous les formulaires d'ajout s'ouvrent en bottom-sheet sur mobile :

```
Mobile (≤640px)          Desktop (>640px)
┌─────────────┐          ┌─────────────────┐
│   content   │          │                 │
├─────────────┤          │   ┌─────────┐   │
│   MODAL     │  ─────▶  │   │  MODAL  │   │
│   (slide    │          │   │(centré) │   │
│    up)      │          │   └─────────┘   │
└─────────────┘          └─────────────────┘
```

---

## 🔐 Sécurité

![JWT](https://img.shields.io/badge/Auth-JWT%20Sessions-purple?style=flat-square)
![Middleware](https://img.shields.io/badge/Middleware-Route%20Protection-blue?style=flat-square)
![BCrypt](https://img.shields.io/badge/Passwords-BCrypt%20Hash-green?style=flat-square)
![Edge](https://img.shields.io/badge/Middleware-Edge%20Runtime%20Safe-orange?style=flat-square)

- **Authentification JWT** via NextAuth.js v5
- **Middleware Edge Runtime** protège toutes les routes
- **Mots de passe hachés** avec BCrypt (cost factor 10)
- **Isolation multi-tenant** par organisation
- **Validation** côté serveur sur tous les endpoints
- **Protection CSRF** intégrée NextAuth

**Architecture auth (Edge safe) :**
```
middleware.ts → auth.config.ts  (pas de bcryptjs, Edge compatible)
API routes   → auth.ts          (bcryptjs OK, Node.js runtime)
```

---

## 📦 Scripts disponibles

```bash
npm run dev          # Serveur de développement (localhost:3000)
npm run build        # Build production optimisé
npm run start        # Démarrer le serveur de production
npm run lint         # Vérification ESLint

npm run db:push      # Synchroniser le schéma Prisma → SQLite
npm run db:seed      # Charger les données de démonstration
npm run db:studio    # Ouvrir Prisma Studio (GUI base de données)
```

---

## 🌱 Données de démonstration

Le seed charge automatiquement :

```
📊 2 propriétés
  ├── Immeuble Plateau (123 Rue Saint-Denis, Montréal)
  │   ├── Unité 101 — Marie Martin       → Loyer: 1 800$/mois  ✅ Payé
  │   ├── Unité 102 — Pierre Tremblay    → Loyer: 1 500$/mois  ⚠️ En retard
  │   ├── Unité 201 — Sophie Gagnon      → Loyer: 2 000$/mois  🔴 Partiel
  │   └── Unité 202 — [VACANT]           → Base: 1 200$/mois
  └── Triplex Rosemont (456 Rue Beaubien Est)
      ├── Unité 1   — Luc Bouchard       → Loyer: 2 200$/mois  🔴 Impayé
      ├── Unité 2   — Isabelle Côté      → Loyer: 1 900$/mois  ✅ Payé
      └── Unité 3   — Antoine Leblanc    → Loyer: 1 850$/mois  ✅ Payé

💳 Historique paiements: 4 mois × 6 baux = 24 paiements
🔧 4 tickets maintenance (OPEN / IN_PROGRESS / COMPLETED)
🚨 4 alertes actives (loyer impayé, baux expirants, maintenance)
🏦 2 hypothèques (Banque Nationale + Desjardins)
```

---

## 🗺 Roadmap

### ✅ MVP Semaine 1-4 (Complété)

- [x] Auth JWT + middleware protection
- [x] CRUD Immeubles / Unités / Locataires
- [x] Gestion baux + alertes expiration
- [x] Enregistrement paiements (tous statuts)
- [x] Dashboard KPIs + graphiques
- [x] Calculs NOI / Cashflow / Cap Rate
- [x] Score risque locataire
- [x] Tickets maintenance
- [x] Projection trésorerie 12 mois
- [x] Simulations (hausse loyer, vacance)
- [x] Rapports mensuel / annuel + export CSV
- [x] UX Mobile-First (bottom nav, FAB, modals)
- [x] Seed avec données réalistes

### 🔄 Version Pro (Prochaines itérations)

- [ ] Paiement en ligne intégré (Stripe)
- [ ] Génération PDF rapports fiscaux
- [ ] Intégration bancaire (Plaid)
- [ ] OCR automatique des factures
- [ ] Notifications push (email / SMS)
- [ ] Module syndic copropriété
- [ ] API publique avec tokens
- [ ] App mobile native (React Native)
- [ ] Tableau de bord multi-utilisateurs
- [ ] Import CSV/Excel masse

### 💼 Monétisation SaaS

| Plan | Prix | Immeubles |
|------|------|-----------|
| **Free** | 0$/mois | 1 immeuble |
| **Pro** | 29$/mois | 5 immeubles |
| **Business** | 59$/mois | Illimité + rapports fiscaux |
| **Enterprise** | Sur demande | Multi-utilisateurs + API |

---

## 🚀 Déploiement Production

### Vercel + NeonDB

```bash
# 1. Créer DB NeonDB (PostgreSQL serverless)
#    → https://neon.tech

# 2. Mettre à jour prisma/schema.prisma
provider = "postgresql"

# 3. Mettre à jour .env
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

# 4. Déployer sur Vercel
vercel --prod

# Variables d'environnement Vercel:
DATABASE_URL=...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://votre-domaine.vercel.app
```

---

## 🤝 Contribution

Les contributions sont les bienvenues !

```bash
git checkout -b feature/ma-fonctionnalite
git commit -m "feat: ajouter ma fonctionnalité"
git push origin feature/ma-fonctionnalite
# Ouvrir une Pull Request
```

**Convention commits :**
- `feat:` nouvelle fonctionnalité
- `fix:` correction de bug
- `docs:` documentation
- `refactor:` refactorisation
- `perf:` amélioration performances

---

## 📄 Licence

```
MIT License — Libre d'utilisation, modification et distribution.
Voir le fichier LICENSE pour plus de détails.
```

---

## 👤 Auteurs

<div align="center">

### Simon-Pierre Boucher

[![Email](https://img.shields.io/badge/Email-spbou4%40protonmail.com-6D4AFF?style=for-the-badge&logo=protonmail&logoColor=white)](mailto:spbou4@protonmail.com)
[![Website](https://img.shields.io/badge/Website-www.spboucher.ai-000000?style=for-the-badge&logo=safari&logoColor=white)](https://www.spboucher.ai)
[![GitHub](https://img.shields.io/badge/GitHub-simonpierreboucher02-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/simonpierreboucher02)

> Architecte logiciel · Développeur full-stack · Investisseur immobilier
>
> Passionné par la création d'outils qui simplifient la gestion immobilière et optimisent la rentabilité des portefeuilles locatifs.

---

### Claude Sonnet (Anthropic)

[![Anthropic](https://img.shields.io/badge/Anthropic-Claude%20Sonnet%204.6-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://www.anthropic.com)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-AI%20Engineering%20Partner-cc785c?style=for-the-badge&logo=anthropic&logoColor=white)](https://claude.ai/claude-code)

> Architecte SaaS IA · Lead Backend Engineer IA · Co-développeur
>
> Ce projet a été entièrement architecturé, développé et livré en collaboration avec Claude Sonnet 4.6 via Claude Code — la CLI d'ingénierie d'Anthropic. De la spécification produit au schéma de base de données, en passant par les formules financières et l'UX mobile-first, chaque composant a été conçu conjointement.

</div>

---

<div align="center">

**Construit avec ❤️ par Simon-Pierre Boucher & Claude Sonnet**

[![Made with Claude](https://img.shields.io/badge/Made%20with-Claude%20Code-D97757?style=flat-square&logo=anthropic&logoColor=white)](https://claude.ai/claude-code)
[![Next.js](https://img.shields.io/badge/Powered%20by-Next.js%2014-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)

*GestionImmo — Simplifier la gestion locative, maximiser la rentabilité.*

</div>
