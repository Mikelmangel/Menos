import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Create demo user
  const hashedPassword = await bcrypt.hash("password123", 12)

  const user = await prisma.user.upsert({
    where: { email: "demo@menos.app" },
    update: {},
    create: {
      name: "Usuario Demo",
      email: "demo@menos.app",
      password: hashedPassword,
    },
  })

  console.log("✅ Usuario demo creado:", user.email)

  // Create demo habits
  const cigarettesHabit = await prisma.badHabit.upsert({
    where: { id: "habit_cigarettes_demo" },
    update: {},
    create: {
      id: "habit_cigarettes_demo",
      userId: user.id,
      name: "Fumar",
      description: "Reducir el consumo de cigarrillos",
      category: "SUBSTANCE",
      unit: "cigarrillos",
      dailyLimit: 5,
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    },
  })

  const socialMediaHabit = await prisma.badHabit.upsert({
    where: { id: "habit_social_demo" },
    update: {},
    create: {
      id: "habit_social_demo",
      userId: user.id,
      name: "Redes Sociales Excesivas",
      description: "Reducir tiempo en redes sociales",
      category: "SCREEN",
      unit: "horas",
      dailyLimit: 2,
      startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
  })

  console.log("✅ Hábitos demo creados")

  // Seed occurrences for the past 30 days
  const now = new Date()
  const occurrences = []

  for (let i = 29; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)

    // Decreasing trend for cigarettes (starting at 10, going down to 3)
    const cigarettesCount = Math.max(2, Math.round(10 - (i * 7) / 29) + Math.floor(Math.random() * 3))
    for (let j = 0; j < cigarettesCount; j++) {
      const logDate = new Date(date)
      logDate.setHours(Math.floor(Math.random() * 16) + 6)
      occurrences.push({
        habitId: cigarettesHabit.id,
        userId: user.id,
        loggedAt: logDate,
        triggerEmotion: ["STRESSED", "BORED", "SOCIAL", "CRAVING"][
          Math.floor(Math.random() * 4)
        ],
        intensity: Math.floor(Math.random() * 3) + 2,
      })
    }

    // Social media habit
    if (i % 3 !== 0) {
      const socialCount = Math.floor(Math.random() * 4) + 1
      for (let j = 0; j < socialCount; j++) {
        const logDate = new Date(date)
        logDate.setHours(Math.floor(Math.random() * 18) + 6)
        occurrences.push({
          habitId: socialMediaHabit.id,
          userId: user.id,
          loggedAt: logDate,
          triggerEmotion: ["BORED", "ANXIOUS", "TIRED"][
            Math.floor(Math.random() * 3)
          ],
          intensity: Math.floor(Math.random() * 3) + 1,
        })
      }
    }
  }

  await prisma.occurrence.createMany({
    data: occurrences,
    skipDuplicates: true,
  })

  console.log(`✅ ${occurrences.length} ocurrencias de demo creadas`)
  console.log("\n🎉 Seed completado!")
  console.log("   Email: demo@menos.app")
  console.log("   Password: password123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
