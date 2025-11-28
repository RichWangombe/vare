import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const subject = await prisma.reputationSubject.create({
    data: {
      type: 'CONTENT',
      displayName: 'Example Article',
      externalId: 'https://example.com/article/1',
      scores: {
        create: {
          score: 82,
          label: 'High',
          signals: {
            example: true,
            note: 'Seed data score',
          },
        },
      },
    },
    include: { scores: true },
  });

  console.log('Seeded subject with score:', subject.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
