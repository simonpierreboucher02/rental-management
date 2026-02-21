import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean up
  await prisma.alert.deleteMany();
  await prisma.document.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.maintenanceTicket.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.mortgage.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.property.deleteMany();
  await prisma.portfolio.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  // Create user
  const hashedPassword = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      email: "admin@rental.com",
      password: hashedPassword,
      name: "Jean Dupont",
      role: "OWNER",
    },
  });

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: "Immobilier Dupont",
      userId: user.id,
    },
  });

  // Create portfolio
  const portfolio = await prisma.portfolio.create({
    data: {
      name: "Portefeuille Principal",
      organizationId: org.id,
    },
  });

  // Create Property 1 — Immeuble Plateau
  const property1 = await prisma.property.create({
    data: {
      name: "Immeuble Plateau",
      address: "123 Rue Saint-Denis",
      city: "Montréal",
      state: "QC",
      zipCode: "H2X 1T7",
      propertyType: "RESIDENTIAL",
      purchasePrice: 750000,
      currentValue: 900000,
      downPayment: 150000,
      portfolioId: portfolio.id,
    },
  });

  // Create Property 2 — Triplex Rosemont
  const property2 = await prisma.property.create({
    data: {
      name: "Triplex Rosemont",
      address: "456 Rue Beaubien Est",
      city: "Montréal",
      state: "QC",
      zipCode: "H2G 1T1",
      propertyType: "RESIDENTIAL",
      purchasePrice: 550000,
      currentValue: 650000,
      downPayment: 110000,
      portfolioId: portfolio.id,
    },
  });

  // Mortgages
  await prisma.mortgage.create({
    data: {
      lender: "Banque Nationale",
      originalAmount: 600000,
      currentBalance: 570000,
      interestRate: 5.25,
      monthlyPayment: 3450,
      startDate: new Date("2022-01-15"),
      endDate: new Date("2047-01-15"),
      propertyId: property1.id,
    },
  });

  await prisma.mortgage.create({
    data: {
      lender: "Desjardins",
      originalAmount: 440000,
      currentBalance: 420000,
      interestRate: 5.0,
      monthlyPayment: 2400,
      startDate: new Date("2023-06-01"),
      endDate: new Date("2048-06-01"),
      propertyId: property2.id,
    },
  });

  // Units — Property 1 (4 units)
  const unit1 = await prisma.unit.create({
    data: { unitNumber: "101", floor: 1, bedrooms: 3, bathrooms: 1, squareFeet: 950, baseRent: 1800, status: "OCCUPIED", propertyId: property1.id },
  });
  const unit2 = await prisma.unit.create({
    data: { unitNumber: "102", floor: 1, bedrooms: 2, bathrooms: 1, squareFeet: 750, baseRent: 1500, status: "OCCUPIED", propertyId: property1.id },
  });
  const unit3 = await prisma.unit.create({
    data: { unitNumber: "201", floor: 2, bedrooms: 3, bathrooms: 2, squareFeet: 1050, baseRent: 2000, status: "OCCUPIED", propertyId: property1.id },
  });
  const unit4 = await prisma.unit.create({
    data: { unitNumber: "202", floor: 2, bedrooms: 1, bathrooms: 1, squareFeet: 550, baseRent: 1200, status: "VACANT", propertyId: property1.id },
  });

  // Units — Property 2 (3 units)
  const unit5 = await prisma.unit.create({
    data: { unitNumber: "1", floor: 1, bedrooms: 4, bathrooms: 2, squareFeet: 1200, baseRent: 2200, status: "OCCUPIED", propertyId: property2.id },
  });
  const unit6 = await prisma.unit.create({
    data: { unitNumber: "2", floor: 2, bedrooms: 3, bathrooms: 1, squareFeet: 950, baseRent: 1900, status: "OCCUPIED", propertyId: property2.id },
  });
  const unit7 = await prisma.unit.create({
    data: { unitNumber: "3", floor: 3, bedrooms: 3, bathrooms: 1, squareFeet: 900, baseRent: 1850, status: "OCCUPIED", propertyId: property2.id },
  });

  // Tenants
  const tenant1 = await prisma.tenant.create({
    data: { firstName: "Marie", lastName: "Martin", email: "marie.martin@email.com", phone: "514-555-0101", annualIncome: 65000 },
  });
  const tenant2 = await prisma.tenant.create({
    data: { firstName: "Pierre", lastName: "Tremblay", email: "pierre.tremblay@email.com", phone: "514-555-0102", annualIncome: 55000 },
  });
  const tenant3 = await prisma.tenant.create({
    data: { firstName: "Sophie", lastName: "Gagnon", email: "sophie.gagnon@email.com", phone: "514-555-0103", annualIncome: 80000 },
  });
  const tenant4 = await prisma.tenant.create({
    data: { firstName: "Luc", lastName: "Bouchard", email: "luc.bouchard@email.com", phone: "514-555-0104", annualIncome: 45000 },
  });
  const tenant5 = await prisma.tenant.create({
    data: { firstName: "Isabelle", lastName: "Côté", email: "isabelle.cote@email.com", phone: "514-555-0105", annualIncome: 72000 },
  });

  // Leases
  const lease1 = await prisma.lease.create({
    data: { startDate: new Date("2024-07-01"), endDate: new Date("2025-06-30"), monthlyRent: 1800, depositAmount: 1800, status: "ACTIVE", unitId: unit1.id, tenantId: tenant1.id },
  });
  const lease2 = await prisma.lease.create({
    data: { startDate: new Date("2024-09-01"), endDate: new Date("2025-08-31"), monthlyRent: 1500, depositAmount: 1500, status: "ACTIVE", unitId: unit2.id, tenantId: tenant2.id },
  });
  const lease3 = await prisma.lease.create({
    data: { startDate: new Date("2023-01-01"), endDate: new Date("2026-03-15"), monthlyRent: 2000, depositAmount: 2000, status: "ACTIVE", unitId: unit3.id, tenantId: tenant3.id },
  });
  const lease4 = await prisma.lease.create({
    data: { startDate: new Date("2024-01-01"), endDate: new Date("2025-12-31"), monthlyRent: 2200, depositAmount: 2200, status: "ACTIVE", unitId: unit5.id, tenantId: tenant4.id },
  });
  const lease5 = await prisma.lease.create({
    data: { startDate: new Date("2023-07-01"), endDate: new Date("2025-06-30"), monthlyRent: 1900, depositAmount: 1900, status: "ACTIVE", unitId: unit6.id, tenantId: tenant5.id },
  });

  // Lease for unit7
  const tenant6 = await prisma.tenant.create({
    data: { firstName: "Antoine", lastName: "Leblanc", email: "antoine.leblanc@email.com", phone: "514-555-0106", annualIncome: 58000 },
  });
  const lease6 = await prisma.lease.create({
    data: { startDate: new Date("2024-10-01"), endDate: new Date("2025-09-30"), monthlyRent: 1850, depositAmount: 1850, status: "ACTIVE", unitId: unit7.id, tenantId: tenant6.id },
  });

  // Payments — generate for last 3 months (Nov, Dec 2025, Jan 2026)
  const now = new Date("2026-02-21");

  // Helper to create payments
  const createPayments = async (lease: { id: string; monthlyRent: number }, scenarios: { month: number; year: number; status: string; paidDate?: Date | null; amount?: number }[]) => {
    for (const s of scenarios) {
      await prisma.payment.create({
        data: {
          amount: s.amount ?? lease.monthlyRent,
          dueDate: new Date(s.year, s.month - 1, 1),
          paidDate: s.paidDate,
          status: s.status,
          leaseId: lease.id,
        },
      });
    }
  };

  // Lease 1 — Marie — good payer
  await createPayments(lease1, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-01") },
    { month: 12, year: 2025, status: "PAID", paidDate: new Date("2025-12-01") },
    { month: 1, year: 2026, status: "PAID", paidDate: new Date("2026-01-03") },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Lease 2 — Pierre — late payer
  await createPayments(lease2, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-08") },
    { month: 12, year: 2025, status: "LATE", paidDate: new Date("2025-12-15") },
    { month: 1, year: 2026, status: "LATE", paidDate: new Date("2026-01-20") },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Lease 3 — Sophie — partial payer
  await createPayments(lease3, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-02") },
    { month: 12, year: 2025, status: "PARTIAL", paidDate: new Date("2025-12-05"), amount: 1500 },
    { month: 1, year: 2026, status: "PAID", paidDate: new Date("2026-01-01") },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Lease 4 — Luc — late/unpaid
  await createPayments(lease4, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-03") },
    { month: 12, year: 2025, status: "LATE", paidDate: new Date("2025-12-22") },
    { month: 1, year: 2026, status: "UNPAID", paidDate: null },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Lease 5 — Isabelle — good payer
  await createPayments(lease5, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-01") },
    { month: 12, year: 2025, status: "PAID", paidDate: new Date("2025-12-01") },
    { month: 1, year: 2026, status: "PAID", paidDate: new Date("2026-01-02") },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Lease 6 — Antoine — good payer
  await createPayments(lease6, [
    { month: 11, year: 2025, status: "PAID", paidDate: new Date("2025-11-01") },
    { month: 12, year: 2025, status: "PAID", paidDate: new Date("2025-12-02") },
    { month: 1, year: 2026, status: "PAID", paidDate: new Date("2026-01-01") },
    { month: 2, year: 2026, status: "PENDING", paidDate: null },
  ]);

  // Expenses — Property 1
  await prisma.expense.createMany({
    data: [
      { description: "Taxes municipales Q4", amount: 1875, category: "TAXES", date: new Date("2025-12-01"), propertyId: property1.id },
      { description: "Assurance immeuble", amount: 450, category: "INSURANCE", date: new Date("2025-12-15"), propertyId: property1.id },
      { description: "Entretien chaudière", amount: 320, category: "MAINTENANCE", date: new Date("2026-01-10"), propertyId: property1.id },
      { description: "Frais gestion", amount: 300, category: "MANAGEMENT", date: new Date("2026-01-01"), propertyId: property1.id },
      { description: "Déneigement", amount: 180, category: "MAINTENANCE", date: new Date("2026-01-15"), propertyId: property1.id },
      { description: "Taxes municipales Q1", amount: 1875, category: "TAXES", date: new Date("2026-02-01"), propertyId: property1.id },
      { description: "Assurance immeuble", amount: 450, category: "INSURANCE", date: new Date("2026-02-15"), propertyId: property1.id },
    ],
  });

  // Expenses — Property 2
  await prisma.expense.createMany({
    data: [
      { description: "Taxes municipales Q4", amount: 1350, category: "TAXES", date: new Date("2025-12-01"), propertyId: property2.id },
      { description: "Assurance triplex", amount: 320, category: "INSURANCE", date: new Date("2025-12-15"), propertyId: property2.id },
      { description: "Plomberie unité 2", amount: 450, category: "MAINTENANCE", date: new Date("2026-01-05"), propertyId: property2.id },
      { description: "Frais gestion", amount: 240, category: "MANAGEMENT", date: new Date("2026-01-01"), propertyId: property2.id },
      { description: "Taxes municipales Q1", amount: 1350, category: "TAXES", date: new Date("2026-02-01"), propertyId: property2.id },
      { description: "Assurance triplex", amount: 320, category: "INSURANCE", date: new Date("2026-02-15"), propertyId: property2.id },
    ],
  });

  // Maintenance tickets
  await prisma.maintenanceTicket.create({
    data: {
      title: "Fuite robinet cuisine",
      description: "Robinet de la cuisine qui coule continuellement",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      estimatedCost: 150,
      vendor: "Plomberie Express",
      vendorPhone: "514-555-9001",
      unitId: unit1.id,
    },
  });

  await prisma.maintenanceTicket.create({
    data: {
      title: "Chauffage défectueux",
      description: "Le radiateur électrique ne fonctionne plus dans la chambre principale",
      priority: "HIGH",
      status: "OPEN",
      estimatedCost: 400,
      unitId: unit2.id,
    },
  });

  await prisma.maintenanceTicket.create({
    data: {
      title: "Dommages plancher salle de bain",
      description: "Plancher de salle de bain endommagé suite à une fuite",
      priority: "HIGH",
      status: "OPEN",
      estimatedCost: 800,
      vendor: "Rénovations Montréal",
      unitId: unit5.id,
    },
  });

  await prisma.maintenanceTicket.create({
    data: {
      title: "Intercom brisé",
      description: "L'intercom de l'entrée principale ne fonctionne plus",
      priority: "LOW",
      status: "COMPLETED",
      estimatedCost: 200,
      actualCost: 185,
      vendor: "Techno Systèmes",
      completedDate: new Date("2026-01-20"),
      unitId: unit3.id,
    },
  });

  // Alerts
  await prisma.alert.createMany({
    data: [
      {
        type: "PAYMENT_LATE",
        severity: "CRITICAL",
        title: "Loyer impayé — Luc Bouchard",
        message: "Le loyer de janvier 2026 pour l'unité 1 (Triplex Rosemont) est impayé depuis 21 jours",
        propertyId: property2.id,
        leaseId: lease4.id,
        isRead: false,
      },
      {
        type: "LEASE_EXPIRING",
        severity: "WARNING",
        title: "Bail expirant — Unité 101",
        message: "Le bail de Marie Martin expire le 30 juin 2025. Renouvellement requis dans 130 jours.",
        propertyId: property1.id,
        leaseId: lease1.id,
        isRead: false,
      },
      {
        type: "LEASE_EXPIRING",
        severity: "WARNING",
        title: "Bail expirant — Unité 2 (Rosemont)",
        message: "Le bail d'Isabelle Côté expire le 30 juin 2025. Renouvellement requis dans 130 jours.",
        propertyId: property2.id,
        leaseId: lease5.id,
        isRead: false,
      },
      {
        type: "MAINTENANCE_URGENT",
        severity: "WARNING",
        title: "Maintenance urgente — Unité 2 (Plateau)",
        message: "Ticket priorité haute: Chauffage défectueux, impact confort locataire",
        propertyId: property1.id,
        isRead: false,
      },
    ],
  });

  console.log("✅ Seed complete!");
  console.log(`📧 Login: admin@rental.com / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
