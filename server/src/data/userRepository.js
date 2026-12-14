import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';
import User from '../models/User.js';
import { createSeedUsers } from './seedData.js';

let users = createSeedUsers();

export function resetUsers(initialUsers = createSeedUsers()) {
  users = initialUsers.map((user) => ({ ...user }));
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, password, ...safeUser } = user;
  return safeUser;
}

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();

  if (isDbConnected()) {
    const doc = await User.findOne({ email: normalized }).select('+password');
    if (!doc) return null;
    return {
      ...doc.toJSON(),
      passwordHash: doc.password,
    };
  }

  return users.find((user) => user.email === normalized) || null;
}

export async function findUserById(id) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await User.findById(id);
    return doc ? doc.toJSON() : null;
  }

  return users.find((user) => user.id === id) || null;
}

export async function createUser({ name, email, password, role = 'user' }) {
  if (isDbConnected()) {
    const doc = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    });
    return doc.toJSON();
  }

  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = {
    id: `user-${crypto.randomUUID()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    role,
    createdAt: now,
    updatedAt: now,
  };
  users.push(user);
  return user;
}
