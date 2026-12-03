import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

/* La contrasena del panel vive solo en el servidor (variable ADMIN_PASSWORD).
   El panel la envia en cada peticion como `Authorization: Bearer <clave>`.
   Sin la variable, las rutas de administracion quedan cerradas: nunca hay una
   clave por defecto. */
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '';
const MIN_PASSWORD_LENGTH = 12;

if (!ADMIN_PASSWORD) {
  console.warn('⚠️  ADMIN_PASSWORD no esta definida: el panel de administracion queda bloqueado.');
} else if (ADMIN_PASSWORD.length < MIN_PASSWORD_LENGTH) {
  console.warn(`⚠️  ADMIN_PASSWORD es corta (< ${MIN_PASSWORD_LENGTH} caracteres). Usa una mas larga en produccion.`);
}

// Se comparan hashes de igual largo con timingSafeEqual: el tiempo de
// respuesta no revela cuantos caracteres coinciden.
const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest();
const expected = sha256(ADMIN_PASSWORD);

export const isValidAdminPassword = (candidate: unknown): boolean =>
  typeof candidate === 'string' &&
  ADMIN_PASSWORD.length > 0 &&
  crypto.timingSafeEqual(sha256(candidate), expected);

const bearerToken = (req: Request): string | undefined => {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined;
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!ADMIN_PASSWORD) {
    res.status(503).json({ error: 'Panel deshabilitado: falta configurar ADMIN_PASSWORD en el servidor' });
    return;
  }
  if (!isValidAdminPassword(bearerToken(req))) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  next();
};

/* Limite de peticiones por IP en memoria. Suficiente para un solo servidor:
   frena la fuerza bruta contra el login y el spam de reservas. Si algun dia
   hay varias instancias, reemplazar por un almacen compartido. */
export const rateLimit = ({ windowMs, max, message }: { windowMs: number; max: number; message: string }) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip ?? 'unknown';
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      // Limpieza ocasional para que el mapa no crezca sin fin.
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      }
      next();
      return;
    }

    entry.count += 1;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      res.status(429).json({ error: message });
      return;
    }
    next();
  };
};
