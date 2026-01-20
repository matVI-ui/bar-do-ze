import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🍺 Iniciando seed do Bar do Zé...");

  // Create admin user
  const adminPassword = await bcrypt.hash("johndoe123", 10);
  const admin2Password = await bcrypt.hash("bardoze2026", 10);

  await prisma.user.upsert({
    where: { email: "john@doe.com" },
    update: {},
    create: {
      email: "john@doe.com",
      password: adminPassword,
      name: "Administrador",
      role: "admin",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@bardoze.com" },
    update: {},
    create: {
      email: "admin@bardoze.com",
      password: admin2Password,
      name: "Zé (Dono)",
      role: "admin",
    },
  });

  console.log("✅ Admin criado!");

  // Create 9 employees - split between morning and night shifts
  const employees = [
    // Morning shift (5 employees)
    { name: "Maria Silva", shift: "morning" },
    { name: "João Santos", shift: "morning" },
    { name: "Ana Oliveira", shift: "morning" },
    { name: "Carlos Lima", shift: "morning" },
    { name: "Fernanda Costa", shift: "morning" },
    // Night shift (4 employees)
    { name: "Pedro Almeida", shift: "night" },
    { name: "Juliana Rocha", shift: "night" },
    { name: "Rafael Souza", shift: "night" },
    { name: "Camila Pereira", shift: "night" },
  ];

  const createdEmployees = [];
  for (const emp of employees) {
    const existing = await prisma.employee.findFirst({
      where: { name: emp.name },
    });

    if (!existing) {
      const created = await prisma.employee.create({
        data: emp,
      });
      createdEmployees.push(created);
    } else {
      createdEmployees.push(existing);
    }
  }

  console.log(`✅ ${employees.length} funcionários criados!`);

  // Create some sample days off for the current and next month
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const sampleDaysOff = [
    // Current month days off
    { employeeIndex: 0, day: 20, month: currentMonth, period: "morning" },
    { employeeIndex: 1, day: 22, month: currentMonth, period: "morning" },
    { employeeIndex: 2, day: 25, month: currentMonth, period: "morning" },
    { employeeIndex: 5, day: 21, month: currentMonth, period: "night" },
    { employeeIndex: 6, day: 23, month: currentMonth, period: "night" },
    { employeeIndex: 7, day: 26, month: currentMonth, period: "night" },
    // Next month days off
    { employeeIndex: 3, day: 5, month: currentMonth + 1, period: "morning" },
    { employeeIndex: 4, day: 8, month: currentMonth + 1, period: "morning" },
    { employeeIndex: 8, day: 10, month: currentMonth + 1, period: "night" },
    { employeeIndex: 0, day: 15, month: currentMonth + 1, period: "morning" },
    { employeeIndex: 5, day: 12, month: currentMonth + 1, period: "night" },
  ];

  for (const dayOff of sampleDaysOff) {
    const employee = createdEmployees[dayOff.employeeIndex];
    if (!employee) continue;

    const date = new Date(currentYear, dayOff.month, dayOff.day);
    
    // Check if already exists
    const existing = await prisma.dayOff.findFirst({
      where: {
        employeeId: employee.id,
        date: date,
        period: dayOff.period,
      },
    });

    if (!existing) {
      await prisma.dayOff.create({
        data: {
          employeeId: employee.id,
          date: date,
          period: dayOff.period,
        },
      });
    }
  }

  console.log("✅ Folgas de exemplo criadas!");
  console.log("🎉 Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
