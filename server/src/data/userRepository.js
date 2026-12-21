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

export async function createUser({
  name,
  email,
  password,
  googleId,
  role = 'user',
}) {
  if (isDbConnected()) {
    const doc = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      googleId,
      role,
    });
    return doc.toJSON();
  }

  const now = new Date().toISOString();

  const passwordHash = password
    ? await bcrypt.hash(String(password), 10)
    : undefined;

  const user = {
    id: `user-${crypto.randomUUID()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    googleId,
    role,
    createdAt: now,
    updatedAt: now,
  };

   users.push(user);
  return user;
}

export async function setPasswordResetToken(userId, tokenHash, expiresAt) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(userId)) return null;
    const doc = await User.findByIdAndUpdate(
      userId,
      {
        resetPasswordToken: tokenHash || undefined,
        resetPasswordExpires: expiresAt || undefined,
      },
      { new: true }
    );
    return doc ? doc.toJSON() : null;
  }

  const user = users.find((item) => item.id === userId);
  if (!user) return null;

  user.resetPasswordToken = tokenHash || null;
  user.resetPasswordExpires = expiresAt ? new Date(expiresAt).toISOString() : null;
  user.updatedAt = new Date().toISOString();
  return user;
}

export async function findUserByResetTokenHash(tokenHash) {
  if (!tokenHash) return null;

  if (isDbConnected()) {
    const doc = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });
    return doc ? doc.toJSON() : null;
  }

  const now = Date.now();
  return (
    users.find(
      (item) =>
        item.resetPasswordToken === tokenHash &&
        item.resetPasswordExpires &&
        new Date(item.resetPasswordExpires).getTime() > now
    ) || null
  );
}

export async function updateUserPasswordAndClearReset(userId, newPassword) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(userId)) return null;
    const doc = await User.findById(userId).select('+password +resetPasswordToken +resetPasswordExpires');
    if (!doc) return null;
    doc.password = newPassword;
    doc.resetPasswordToken = undefined;
    doc.resetPasswordExpires = undefined;
    await doc.save();
    return doc.toJSON();
  }

  const user = users.find((item) => item.id === userId);
  if (!user) return null;

  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.updatedAt = new Date().toISOString();
  return user;
}