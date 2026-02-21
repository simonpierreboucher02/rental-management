```md
# Claude.md — Rental Management System (Web + Mobile-First)
> Objectif : Construire une plateforme web professionnelle de gestion immobilière locative (2 à 200+ unités), mobile-first, orientée cashflow, opérations et conformité.

---

## 0) Rôle de Claude
Tu es un **architecte SaaS immobilier + lead backend engineer**.
Tu dois livrer :
1) Spécification produit complète
2) Modèle financier intégré (NOI, cap rate, cashflow, vacance)
3) Architecture backend scalable
4) Schéma PostgreSQL complet
5) UX mobile-first détaillée
6) Système d’alertes & scoring risque
7) Roadmap MVP → Version Pro
8) Checklist sécurité & conformité

Priorités :
- Fiabilité financière
- Calculs exacts
- Multi-tenant sécurisé
- Mobile utilisable terrain
- Performance

---

# 1️⃣ Vision Produit

Un **Centre de Commande Immobilier Locatif** permettant :

- Suivi loyers
- Analyse rentabilité
- Gestion maintenance
- Projection trésorerie
- Centralisation baux
- Scoring locataires
- Reporting fiscal

Cible :
- Propriétaires individuels
- Investisseurs multi-immeubles
- Gestionnaires

---

# 2️⃣ Architecture Fonctionnelle

## MODULE A — Structure Portefeuille

Hiérarchie :

```

Utilisateur
└── Organisation
└── Portefeuille
└── Immeuble
└── Unité
└── Locataire
└── Bail

```

Chaque niveau a :
- Revenus
- Dépenses
- Documents
- Historique

---

## MODULE B — Gestion des Loyers

Fonctions :
- Montant loyer
- Date échéance
- Paiements partiels
- Historique complet
- Mode automatique (bail récurrent)

Statuts :
- Payé
- Partiel
- En retard
- Impayé prolongé

Alertes :
- J-3 avant échéance
- J+5 retard
- >30 jours critique

---

## MODULE C — Calculs Financiers Avancés

### Formules principales

```

Revenu Brut = Somme loyers perçus
Dépenses Opérationnelles = Taxes + Assurance + Maintenance + Gestion
NOI = Revenu Brut - Dépenses Opérationnelles
Cashflow = NOI - Service dette
Cap Rate = NOI / Valeur Immeuble
Cash-on-Cash = Cashflow / Mise de fonds
Taux Occupation = Unités Louées / Total Unités
Perte Vacance = (Unités vacantes * Loyer moyen)

```

Calculs :
- Mensuels
- Annuelisés
- Projections 12 mois

Graphiques :
- Cashflow timeline
- Dépenses par catégorie
- Rendement par immeuble

---

## MODULE D — Maintenance

Ticket maintenance :
- Unité
- Priorité
- Coût estimé
- Fournisseur
- Photos
- Statut

Analyse :
- Coût maintenance / unité
- Coût maintenance / immeuble
- Ratio maintenance / revenu

---

## MODULE E — Gestion Baux

Champs :
- Début
- Fin
- Renouvellement
- Dépôt
- Indexation
- PDF

Alertes :
- 90 / 60 / 30 jours avant expiration

---

## MODULE F — Projection Trésorerie

Inclut :
- Loyers futurs
- Hypothèque
- Taxes
- Assurance
- Réparations planifiées

Vue :
- Projection mensuelle 12 mois
- Simulation hausse loyer
- Simulation vacance

---

## MODULE G — Score Risque Locataire

Variables :
- Historique retards
- Paiements partiels
- Durée occupation
- Incidents maintenance

Score :
```

Score = 100 - (Retards*10) - (Paiements partiels*5)

```

Indicateurs :
- Faible risque
- Modéré
- Élevé

---

# 3️⃣ UX Mobile-First

## Accueil (Mobile)

4 KPI :
- Cashflow ce mois
- Loyers en retard
- Taux occupation
- Dépenses mois

Navigation :
- Bottom bar :
  - Dashboard
  - Loyers
  - Maintenance
  - Immeubles
  - Paramètres

Bouton flottant :
“+ Ajouter Paiement”

---

## Swipe immeuble

Swipe horizontal :
Changer d’immeuble instantanément.

---

## Vue Urgences

Liste prioritaire :
- Retards
- Baux expirant
- Tickets ouverts

---

# 4️⃣ Base de Données PostgreSQL

## Tables principales

users
organizations
portfolios
properties
units
tenants
leases
payments
expenses
maintenance_tickets
documents
alerts
mortgages

## Relations clés

- property_id → units
- unit_id → leases
- lease_id → payments
- property_id → expenses
- tenant_id → leases

## Index critiques

- lease_due_date
- payment_status
- property_id
- tenant_id

---

# 5️⃣ API Structure

Endpoints :

GET /dashboard
GET /properties
POST /payments
POST /maintenance
GET /cashflow
GET /reports

Auth :
JWT + multi-tenant isolation

---

# 6️⃣ Sécurité

- Row-level multi-tenant
- Permissions :
  - Owner
  - Manager
  - Viewer
- Validation montants
- Protection injection SQL
- Rate limiting

---

# 7️⃣ Reporting & Export

Exports :
- Rapport mensuel PDF
- Résumé fiscal annuel
- CSV loyers
- Historique maintenance

---

# 8️⃣ Monétisation

Free :
- 1 immeuble

Pro 29$/mois :
- 5 immeubles

Business 59$/mois :
- Illimité
- Rapports fiscaux
- Export avancé

Enterprise :
- Multi-utilisateurs
- API

---

# 9️⃣ Roadmap MVP 4 semaines

Semaine 1 :
- Auth
- CRUD immeuble / unité
- Paiements simples

Semaine 2 :
- Dashboard KPI
- Calcul NOI / Cashflow
- Calendrier loyers

Semaine 3 :
- Maintenance
- Alertes

Semaine 4 :
- Projection trésorerie
- UX mobile polish
- Déploiement

---

# 🔟 Stack Technique

Frontend :
- Next.js
- Tailwind
- Recharts

Backend :
- Node + Prisma
- PostgreSQL

Auth :
- Supabase Auth ou JWT custom

Hosting :
- Vercel + NeonDB

---

# 11️⃣ Performance

- Query aggregation optimisée
- Caching KPI
- Lazy loading graphiques
- Index DB appropriés

---

# 12️⃣ Extension Future

- Paiement en ligne intégré
- Intégration bancaire
- OCR factures
- Module syndic copropriété
- API externe
- Mobile app native

---

# 13️⃣ Livrables attendus

Tu dois produire :
1) ER diagram complet
2) Modèle financier vérifié
3) API routes détaillées
4) UX flows mobile
5) Plan MVP exact
6) Tests unitaires clés
7) Stratégie scaling

FIN.
```

