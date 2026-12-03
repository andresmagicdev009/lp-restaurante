import fs from 'fs';
import path from 'path';
import type { PrismaClient } from '@prisma/client';

/* Carga inicial para un servidor nuevo: la base de produccion arranca vacia,
   asi que si no hay ninguna categoria se copia el menu exportado del entorno
   local (prisma/seed/menu.json) y sus fotos (prisma/seed/uploads/menu).
   Si ya hay datos no toca nada: lo editado desde el panel nunca se pisa. */

interface SeedItem {
  name: string; desc: string | null; price: string; badge: string | null; image: string | null; order: number;
}
interface SeedCategory {
  title: string; restaurantKey: string; order: number; items: SeedItem[];
}

const seedDir = path.resolve(__dirname, '../prisma/seed');
// En desarrollo (ts-node-dev) __dirname es src/backend; compilado es dist/.
const candidates = [seedDir, path.resolve(__dirname, '../../prisma/seed')];
const findSeedDir = () => candidates.find((dir) => fs.existsSync(path.join(dir, 'menu.json')));

export async function seedIfEmpty(prisma: PrismaClient, uploadsDir: string) {
  const dir = findSeedDir();
  if (!dir) return;

  // Fotos: se copian las que falten, aunque el menu ya exista.
  const seedUploads = path.join(dir, 'uploads', 'menu');
  if (fs.existsSync(seedUploads)) {
    for (const file of fs.readdirSync(seedUploads)) {
      const target = path.join(uploadsDir, file);
      if (!fs.existsSync(target)) fs.copyFileSync(path.join(seedUploads, file), target);
    }
  }

  const existing = await prisma.menuCategory.count();
  if (existing > 0) return;

  const categories: SeedCategory[] = JSON.parse(fs.readFileSync(path.join(dir, 'menu.json'), 'utf8'));
  for (const cat of categories) {
    await prisma.menuCategory.create({
      data: {
        title: cat.title,
        restaurantKey: cat.restaurantKey,
        order: cat.order,
        items: { create: cat.items },
      },
    });
  }
  console.log(`🌱 Menu inicial cargado: ${categories.length} categorias.`);
}
