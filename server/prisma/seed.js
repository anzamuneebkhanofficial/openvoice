import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  {
    slug: "public-services",
    name: "Public Services",
    description:
      "Transit, healthcare access, municipal infrastructure, libraries, and essential civic services.",
    icon: "train",
  },
  {
    slug: "technology",
    name: "Technology",
    description:
      "Digital infrastructure, privacy engineering, open-source software, AI governance, and online life.",
    icon: "cpu",
  },
  {
    slug: "education",
    name: "Education",
    description:
      "Schools, universities, vocational training, curriculum policy, and lifelong learning.",
    icon: "graduation-cap",
  },
  {
    slug: "economy",
    name: "Economy",
    description:
      "Housing affordability, labor markets, trade, public budgets, and sustainable growth.",
    icon: "landmark",
  },
  {
    slug: "society",
    name: "Society",
    description:
      "Community norms, media literacy, urban living, accessibility, and intergenerational perspectives.",
    icon: "users",
  },
  {
    slug: "environment",
    name: "Environment",
    description:
      "Energy transitions, climate adaptation, waste reduction, water systems, and urban ecology.",
    icon: "leaf",
  },
];

async function main() {
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
      },
      create: cat,
    });
  }
  console.log(`Seeded ${CATEGORIES.length} OpenVoice categories.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
