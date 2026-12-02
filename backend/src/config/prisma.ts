import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export async function desconectarBaseDatos(): Promise<void> {
  await prisma.$disconnect();
}
