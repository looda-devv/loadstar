import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@loadstar.app";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo account already exists.");
    return;
  }

  const hashed = await bcrypt.hash("password123", 10);

  const org = await prisma.organization.create({
    data: {
      name: "Demo Farm & Poultry",
      users: { create: { name: "Demo Farm Manager", email, password: hashed, role: "admin" } },
      criticalZones: {
        create: [
          { name: "Cold Room", description: "Egg and product cold storage at 2-4°C", maxSafeOutageHours: 4, priority: "critical" },
          { name: "Brooder Shed", description: "Day-old chick climate control", maxSafeOutageHours: 1.5, priority: "critical" },
          { name: "Borehole Pump", description: "Water supply for livestock", maxSafeOutageHours: 8, priority: "high" },
          { name: "Office & Packhouse", description: "Non-perishable operations", maxSafeOutageHours: 24, priority: "medium" },
        ],
      },
      powerAssets: {
        create: [
          { name: "20kVA Diesel Generator", type: "generator", capacityKw: 16, fuelType: "Diesel", status: "standby" },
          { name: "Rooftop Solar Array", type: "solar", capacityKw: 8, status: "running" },
        ],
      },
    },
  });

  const closedOutage = await prisma.outageEvent.create({
    data: {
      orgId: org.id,
      cause: "load_shedding",
      stage: 4,
      startTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000),
      notes: "Stage 4 schedule, block 7.",
    },
  });

  const coldRoom = await prisma.criticalZone.findFirst({ where: { orgId: org.id, name: "Cold Room" } });
  if (coldRoom) {
    await prisma.zoneImpact.create({
      data: {
        outageEventId: closedOutage.id,
        criticalZoneId: coldRoom.id,
        exceededSafeLimit: false,
        notes: "Generator brought online after 40 minutes, no spoilage.",
      },
    });
  }

  console.log(`Seeded demo org ${org.id}. Login with ${email} / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
