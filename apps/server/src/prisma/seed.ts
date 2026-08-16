import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ─── Cleanup ──────────────────────────────────────────────────────────────
  await prisma.document.deleteMany();
  await prisma.workProgress.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.material.deleteMany();
  await prisma.labourEntry.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.user.deleteMany();

  // ─── Users ────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 12);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@prorg.dev',
      passwordHash,
      firstName: 'Alex',
      lastName: 'Thompson',
      role: 'ADMIN',
    },
  });

  const pm1 = await prisma.user.create({
    data: {
      email: 'sarah.chen@prorg.dev',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Chen',
      role: 'PROJECT_MANAGER',
    },
  });

  const pm2 = await prisma.user.create({
    data: {
      email: 'marcus.johnson@prorg.dev',
      passwordHash,
      firstName: 'Marcus',
      lastName: 'Johnson',
      role: 'PROJECT_MANAGER',
    },
  });

  const engineer1 = await prisma.user.create({
    data: {
      email: 'emily.rodriguez@prorg.dev',
      passwordHash,
      firstName: 'Emily',
      lastName: 'Rodriguez',
      role: 'ENGINEER',
    },
  });

  console.log('✅ Users created');

  // ─── Employees ────────────────────────────────────────────────────────────
  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        firstName: 'James',
        lastName: 'Wilson',
        email: 'james.wilson@contractor.com',
        phone: '+1-555-0101',
        role: 'FOREMAN',
        employmentType: 'CONTRACT',
        dailyRate: 280,
        skills: ['Concrete Work', 'Structural Steel', 'Site Management'],
        joinedAt: new Date('2024-01-15'),
      },
    }),
    prisma.employee.create({
      data: {
        firstName: 'Maria',
        lastName: 'Santos',
        email: 'maria.santos@contractor.com',
        phone: '+1-555-0102',
        role: 'SITE_ENGINEER',
        employmentType: 'FULL_TIME',
        monthlyRate: 6500,
        skills: ['AutoCAD', 'Structural Analysis', 'Project Planning'],
        joinedAt: new Date('2023-06-01'),
      },
    }),
    prisma.employee.create({
      data: {
        firstName: 'David',
        lastName: 'Park',
        phone: '+1-555-0103',
        role: 'SKILLED_WORKER',
        employmentType: 'DAILY_LABOUR',
        dailyRate: 180,
        skills: ['Welding', 'Electrical Rough-in'],
        joinedAt: new Date('2024-03-10'),
      },
    }),
    prisma.employee.create({
      data: {
        firstName: 'Robert',
        lastName: 'Kim',
        phone: '+1-555-0104',
        role: 'GENERAL_LABOUR',
        employmentType: 'DAILY_LABOUR',
        dailyRate: 120,
        skills: ['General Construction', 'Material Handling'],
        joinedAt: new Date('2024-04-01'),
      },
    }),
    prisma.employee.create({
      data: {
        firstName: 'Ahmed',
        lastName: 'Hassan',
        email: 'ahmed.hassan@contractor.com',
        phone: '+1-555-0105',
        role: 'SAFETY_OFFICER',
        employmentType: 'CONTRACT',
        monthlyRate: 5200,
        skills: ['OSHA Certification', 'Risk Assessment', 'Emergency Response'],
        joinedAt: new Date('2024-01-01'),
      },
    }),
  ]);

  console.log('✅ Employees created');

  // ─── Projects ─────────────────────────────────────────────────────────────
  const project1 = await prisma.project.create({
    data: {
      code: 'PRJ-2024-001',
      name: 'Riverside Commercial Complex',
      description:
        'A mixed-use development featuring retail spaces, offices, and underground parking. 12-story building with modern sustainable design.',
      client: 'Westbrook Developments LLC',
      location: '450 Riverside Drive, Portland, OR',
      status: 'IN_PROGRESS',
      startDate: new Date('2024-03-01'),
      expectedEndDate: new Date('2025-12-31'),
      budget: 8500000,
      totalSpent: 3240000,
      remainingBudget: 5260000,
      progressPercentage: 38,
      projectManagerId: pm1.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      code: 'PRJ-2024-002',
      name: 'Harbor Bridge Rehabilitation',
      description:
        'Structural rehabilitation and modernization of the historic Harbor Bridge including seismic upgrades and traffic improvements.',
      client: 'City of Portland - Dept. of Transportation',
      location: 'Harbor Bridge, Portland, OR',
      status: 'IN_PROGRESS',
      startDate: new Date('2024-06-15'),
      expectedEndDate: new Date('2025-09-30'),
      budget: 12000000,
      totalSpent: 2800000,
      remainingBudget: 9200000,
      progressPercentage: 23,
      projectManagerId: pm2.id,
    },
  });

  const project3 = await prisma.project.create({
    data: {
      code: 'PRJ-2025-001',
      name: 'Oakwood Residential Estate',
      description:
        'Luxury residential development with 45 single-family homes, community center, and landscaped parks.',
      client: 'Greenfield Properties Group',
      location: 'Oakwood Heights, Beaverton, OR',
      status: 'PLANNING',
      startDate: new Date('2025-02-01'),
      expectedEndDate: new Date('2026-08-31'),
      budget: 15500000,
      totalSpent: 125000,
      remainingBudget: 15375000,
      progressPercentage: 2,
      projectManagerId: pm1.id,
    },
  });

  const project4 = await prisma.project.create({
    data: {
      code: 'PRJ-2023-001',
      name: 'Tech Campus Phase 1',
      description:
        'Modern technology campus featuring three interconnected office buildings with shared amenities, data center, and parking structure.',
      client: 'NovaTech Industries',
      location: '2200 Innovation Blvd, Hillsboro, OR',
      status: 'COMPLETED',
      startDate: new Date('2023-01-10'),
      expectedEndDate: new Date('2024-06-30'),
      actualEndDate: new Date('2024-07-15'),
      budget: 22000000,
      totalSpent: 21500000,
      remainingBudget: 500000,
      progressPercentage: 100,
      projectManagerId: pm2.id,
    },
  });

  const project5 = await prisma.project.create({
    data: {
      code: 'PRJ-2024-003',
      name: 'Waterfront Hotel & Spa',
      description:
        'Five-star hotel featuring 200 rooms, rooftop restaurant, full-service spa, and event facilities overlooking the waterfront.',
      client: 'Pacific Hospitality Group',
      location: '1 Waterfront Plaza, Astoria, OR',
      status: 'ON_HOLD',
      startDate: new Date('2024-09-01'),
      expectedEndDate: new Date('2026-06-30'),
      budget: 35000000,
      totalSpent: 890000,
      remainingBudget: 34110000,
      progressPercentage: 5,
      projectManagerId: pm1.id,
    },
  });

  console.log('✅ Projects created');

  // ─── Tasks ────────────────────────────────────────────────────────────────
  await Promise.all([
    // Project 1 tasks
    prisma.task.create({
      data: {
        projectId: project1.id,
        title: 'Complete foundation waterproofing',
        description: 'Apply waterproofing membrane to all below-grade walls and floor slabs',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        assigneeId: engineer1.id,
        dueDate: new Date('2025-09-15'),
      },
    }),
    prisma.task.create({
      data: {
        projectId: project1.id,
        title: 'Structural steel inspection - Level 5',
        description: 'Third-party inspection of all structural steel connections on Level 5',
        status: 'TODO',
        priority: 'CRITICAL',
        assigneeId: engineer1.id,
        dueDate: new Date('2025-09-30'),
      },
    }),
    prisma.task.create({
      data: {
        projectId: project1.id,
        title: 'Electrical rough-in floors 1-3',
        description: 'Complete all electrical conduit and rough-in work for floors 1 through 3',
        status: 'DONE',
        priority: 'HIGH',
        completedAt: new Date('2025-08-01'),
      },
    }),
    prisma.task.create({
      data: {
        projectId: project1.id,
        title: 'Curtain wall installation planning',
        description: 'Coordinate with curtain wall supplier for installation schedule',
        status: 'REVIEW',
        priority: 'MEDIUM',
        dueDate: new Date('2025-10-01'),
      },
    }),
    // Project 2 tasks
    prisma.task.create({
      data: {
        projectId: project2.id,
        title: 'Traffic management plan review',
        description: 'Submit and get approval for updated traffic management plan from city',
        status: 'DONE',
        priority: 'CRITICAL',
        completedAt: new Date('2025-07-15'),
      },
    }),
    prisma.task.create({
      data: {
        projectId: project2.id,
        title: 'Seismic sensor installation',
        description: 'Install 24 seismic monitoring sensors at key structural points',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date('2025-10-15'),
      },
    }),
    // Project 3 tasks
    prisma.task.create({
      data: {
        projectId: project3.id,
        title: 'Geotechnical survey',
        description: 'Complete soil investigation and geotechnical report for all 45 lots',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date('2025-10-30'),
      },
    }),
    prisma.task.create({
      data: {
        projectId: project3.id,
        title: 'HOA documents preparation',
        description: 'Prepare homeowners association governing documents and CC&Rs',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date('2025-12-01'),
      },
    }),
  ]);

  console.log('✅ Tasks created');

  // ─── Expenses ─────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.expense.create({
      data: {
        projectId: project1.id,
        title: 'Ready-mix concrete delivery',
        description: 'Concrete for Level 4 floor slab pour',
        category: 'MATERIALS',
        amount: 185000,
        date: new Date('2025-08-05'),
        vendor: 'Pacific Ready Mix Co.',
        invoiceNumber: 'PRM-2025-4421',
        isApproved: true,
        approvedById: pm1.id,
      },
    }),
    prisma.expense.create({
      data: {
        projectId: project1.id,
        title: 'Tower crane monthly rental',
        description: 'Liebherr 420 EC-B tower crane - August 2025',
        category: 'EQUIPMENT',
        amount: 28500,
        date: new Date('2025-08-01'),
        vendor: 'Crane Masters Northwest',
        invoiceNumber: 'CMN-080-2025',
        isApproved: true,
        approvedById: pm1.id,
      },
    }),
    prisma.expense.create({
      data: {
        projectId: project1.id,
        title: 'Electrical subcontractor payment',
        description: 'Progress payment #6 for electrical work floors 1-4',
        category: 'SUBCONTRACTOR',
        amount: 245000,
        date: new Date('2025-08-10'),
        vendor: 'Pacific Electrical Contractors Inc.',
        invoiceNumber: 'PEC-2025-0068',
        isApproved: false,
      },
    }),
    prisma.expense.create({
      data: {
        projectId: project2.id,
        title: 'Structural steel - Phase 1',
        description: 'High-strength steel beams and plates for bridge reinforcement',
        category: 'MATERIALS',
        amount: 890000,
        date: new Date('2025-07-20'),
        vendor: 'Northwest Steel Fabricators',
        invoiceNumber: 'NSF-2025-1892',
        isApproved: true,
        approvedById: pm2.id,
      },
    }),
    prisma.expense.create({
      data: {
        projectId: project2.id,
        title: 'Traffic control equipment',
        description: 'Rental of traffic barriers, signs, and electronic message boards',
        category: 'EQUIPMENT',
        amount: 45000,
        date: new Date('2025-06-15'),
        vendor: 'Traffic Safety Solutions',
        invoiceNumber: 'TSS-20250615',
        isApproved: true,
        approvedById: pm2.id,
      },
    }),
    prisma.expense.create({
      data: {
        projectId: project3.id,
        title: 'Site survey and geotechnical study',
        description: 'Initial site survey, boundary survey, and soil investigation',
        category: 'PERMITS',
        amount: 78000,
        date: new Date('2025-08-12'),
        vendor: 'GeoTech Northwest LLC',
        invoiceNumber: 'GTN-2025-344',
        isApproved: true,
        approvedById: pm1.id,
      },
    }),
  ]);

  console.log('✅ Expenses created');

  // ─── Materials ────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.material.create({
      data: {
        projectId: project1.id,
        name: 'Portland Cement Type I/II',
        category: 'CONCRETE',
        unit: 'BAG',
        quantityOrdered: 5000,
        quantityDelivered: 3800,
        quantityUsed: 3600,
        unitCost: 18.5,
        totalCost: 92500,
        supplier: 'Ash Grove Cement',
        deliveryDate: new Date('2025-07-01'),
      },
    }),
    prisma.material.create({
      data: {
        projectId: project1.id,
        name: 'Structural Steel W-Beams',
        category: 'STEEL',
        unit: 'TON',
        quantityOrdered: 850,
        quantityDelivered: 650,
        quantityUsed: 600,
        unitCost: 1850,
        totalCost: 1572500,
        supplier: 'Northwest Steel Fabricators',
        deliveryDate: new Date('2025-06-15'),
      },
    }),
    prisma.material.create({
      data: {
        projectId: project1.id,
        name: 'Aluminum Curtain Wall System',
        category: 'FINISHING',
        unit: 'M2',
        quantityOrdered: 2400,
        quantityDelivered: 0,
        quantityUsed: 0,
        unitCost: 420,
        totalCost: 1008000,
        supplier: 'Permasteelisa Group',
        deliveryDate: new Date('2025-11-01'),
      },
    }),
  ]);

  console.log('✅ Materials created');

  // ─── Labour Entries ───────────────────────────────────────────────────────
  const recentDates = [
    new Date('2025-08-11'),
    new Date('2025-08-12'),
    new Date('2025-08-13'),
    new Date('2025-08-14'),
    new Date('2025-08-15'),
  ];

  for (const date of recentDates) {
    await prisma.labourEntry.create({
      data: {
        projectId: project1.id,
        employeeId: employees[0].id, // James Wilson - Foreman
        date,
        hoursWorked: 9,
        dailyRate: 280,
        totalAmount: 280 * (9 / 8),
      },
    });
    await prisma.labourEntry.create({
      data: {
        projectId: project1.id,
        employeeId: employees[2].id, // David Park - Skilled worker
        date,
        hoursWorked: 8,
        dailyRate: 180,
        totalAmount: 180,
      },
    });
  }

  console.log('✅ Labour entries created');

  // ─── Budgets ──────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.budget.create({
      data: {
        projectId: project1.id,
        category: 'LABOUR',
        allocatedAmount: 2500000,
        spentAmount: 980000,
        remainingAmount: 1520000,
      },
    }),
    prisma.budget.create({
      data: {
        projectId: project1.id,
        category: 'MATERIALS',
        allocatedAmount: 3500000,
        spentAmount: 1420000,
        remainingAmount: 2080000,
      },
    }),
    prisma.budget.create({
      data: {
        projectId: project1.id,
        category: 'EQUIPMENT',
        allocatedAmount: 800000,
        spentAmount: 342000,
        remainingAmount: 458000,
      },
    }),
    prisma.budget.create({
      data: {
        projectId: project1.id,
        category: 'SUBCONTRACTOR',
        allocatedAmount: 1200000,
        spentAmount: 498000,
        remainingAmount: 702000,
      },
    }),
  ]);

  console.log('✅ Budgets created');

  // ─── Work Progress ────────────────────────────────────────────────────────
  await Promise.all([
    prisma.workProgress.create({
      data: {
        projectId: project1.id,
        phase: 'FOUNDATION',
        title: 'Foundation & Basement',
        plannedPercentage: 100,
        actualPercentage: 100,
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-08-15'),
        notes: 'Completed on schedule',
      },
    }),
    prisma.workProgress.create({
      data: {
        projectId: project1.id,
        phase: 'STRUCTURE',
        title: 'Structural Frame',
        plannedPercentage: 65,
        actualPercentage: 58,
        startDate: new Date('2024-08-01'),
        notes: 'Slightly behind due to steel delivery delays',
      },
    }),
    prisma.workProgress.create({
      data: {
        projectId: project1.id,
        phase: 'ELECTRICAL',
        title: 'Electrical Rough-in',
        plannedPercentage: 30,
        actualPercentage: 28,
        startDate: new Date('2025-01-15'),
        notes: 'On track',
      },
    }),
    prisma.workProgress.create({
      data: {
        projectId: project1.id,
        phase: 'PLUMBING',
        title: 'Plumbing Rough-in',
        plannedPercentage: 25,
        actualPercentage: 20,
        startDate: new Date('2025-02-01'),
      },
    }),
  ]);

  console.log('✅ Work progress created');

  console.log('\n✨ Seed completed successfully!');
  console.log('\n📋 Login credentials:');
  console.log('  Admin:    admin@prorg.dev / password123');
  console.log('  PM:       sarah.chen@prorg.dev / password123');
  console.log('  PM:       marcus.johnson@prorg.dev / password123');
  console.log('  Engineer: emily.rodriguez@prorg.dev / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
