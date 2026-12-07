import { Router } from 'express';
import prisma from '../config/prisma';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';

const router = Router();

router.post('/login', async (req, res) => {
  const { mobile, password } = req.body as { mobile: string; password: string };
  const user = await prisma.user.findUnique({ where: { mobile } });
  if (!user || !user.isActive) return res.status(401).json({ error: 'Invalid login' });

  const valid = await argon2.verify(user.passwordHash, password);
  if (!valid) return res.status(401).json({ error: 'Invalid login' });

  const accessToken = jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET!,
    { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
  );
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: '30d',
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    secure: process.env.NODE_ENV === 'production',
  });
  return res.json({ accessToken, user: { id: user.id, name: user.name, role: user.role } });
});

export default router;
