import { Router } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import prisma from '../config/prisma';
import { auth, roleCheck } from '../middleware/auth';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits'),
  password: z.string().min(6).default('Staff@123'),
  role: z.enum(['OWNER', 'MANAGER', 'STAFF']).default('STAFF'),
  email: z.string().optional(),
  branch: z.string().default('Nathan Agencies Main'),
  isActive: z.boolean().default(true),
});

router.get('/', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      mobile: true,
      email: true,
      role: true,
      branch: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return res.json(users);
});

router.post('/', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const data = createUserSchema.parse(req.body);
    const passwordHash = await argon2.hash(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email || null,
        branch: data.branch,
        role: data.role,
        isActive: data.isActive,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
        role: true,
        branch: true,
        isActive: true,
        createdAt: true,
      },
    });
    return res.json(user);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { name, mobile, email, branch, role, isActive, password } = req.body;
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (email !== undefined) updateData.email = email || null;
    if (branch !== undefined) updateData.branch = branch;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (password && String(password).length >= 6) {
      updateData.passwordHash = await argon2.hash(String(password));
    }

    const updated = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
        role: true,
        branch: true,
        isActive: true,
        createdAt: true,
      },
    });
    return res.json(updated);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', auth, roleCheck('OWNER'), async (req, res) => {
  try {
    if (String(req.params.id) === req.user!.id) {
      return res.status(400).json({ error: 'Cannot delete your own active account' });
    }
    await prisma.user.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

export default router;
