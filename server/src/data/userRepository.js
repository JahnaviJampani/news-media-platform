import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';
import User from '../models/User.js';
import { createSeedUsers } from './seedData.js';

// Initializes the in-memory user store with default seed accounts.
// Used as a fallback when the MongoDB connection is unavailable.
let users = createSeedUsers();

// Resets the in-memory user store with the provided users or default seed data.
export function resetUsers(initialUsers = createSeedUsers()) {
  users = initialUsers.map((user) => ({ ...user }));
}

// Removes password-related fields before returning user data to the client.
export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, password, ...safeUser } = user;
  return safeUser;
}

// Finds a user by email using MongoDB when connected,
// otherwise searches the in-memory user store.
export async function findUserByEmail(email) {
  // Normalize the email to make lookups case-insensitive.
  const normalized = email.trim().toLowerCase();

  if (isDbConnected()) {
    // Explicitly selects the password field because it may be excluded by default.
    const doc = await User.findOne({ email: normalized }).select('+password');
    if (!doc) return null;

    // Maps the MongoDB password field to the repository's passwordHash property.
    return {
      ...doc.toJSON(),
      passwordHash: doc.password,
    };
  }

  return users.find((user) => user.email === normalized) || null;
}

// Finds a user by their ID from MongoDB or the in-memory store.
export async function findUserById(id) {
  if (isDbConnected()) {
    // Validate the ID before querying MongoDB.
    if (!mongoose.isValidObjectId(id)) return null;

    const doc = await User.findById(id);
    return doc ? doc.toJSON() : null;
  }

  return users.find((user) => user.id === id) || null;
}

// Creates a new user account with the supplied registration details.
// Supports both MongoDB storage and an in-memory fallback.
export async function createUser({
  name,
  email,
  password,
  googleId,
  role = 'user',
}) {
  if (isDbConnected()) {
    // MongoDB handles password hashing through the User model's configuration.
    const doc = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      googleId,
      role,
    });
    return doc.toJSON();
  }

  // Generate timestamps and a unique ID for the in-memory user record.
  const now = new Date().toISOString();

  // Hash the password before storing it in memory.
  // Accounts created without a password can use Google authentication.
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

  // Add the newly created user to the in-memory collection.
  users.push(user);
  return user;
}

// Stores a hashed password-reset token and its expiration time for a user.
export async function setPasswordResetToken(userId, tokenHash, expiresAt) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(userId)) return null;

    // Updates the reset token fields and returns the updated user document.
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

  // Find the user in the in-memory collection.
  const user = users.find((item) => item.id === userId);
  if (!user) return null;

  // Store the token hash and expiration date, then update the timestamp.
  user.resetPasswordToken = tokenHash || null;
  user.resetPasswordExpires = expiresAt ? new Date(expiresAt).toISOString() : null;
  user.updatedAt = new Date().toISOString();
  return user;
}

// Finds a user with a matching password-reset token that has not expired.
export async function findUserByResetTokenHash(tokenHash) {
  if (!tokenHash) return null;

  if (isDbConnected()) {
    // MongoDB checks that the stored token matches and expires in the future.
    const doc = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });
    return doc ? doc.toJSON() : null;
  }

  // Perform the equivalent token and expiration checks in memory.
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

// Updates a user's password and clears the password-reset token
// so that the same reset link cannot be reused.
export async function updateUserPasswordAndClearReset(userId, newPassword) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(userId)) return null;

    // Load the password and reset-token fields so they can be updated.
    const doc = await User.findById(userId).select('+password +resetPasswordToken +resetPasswordExpires');
    if (!doc) return null;

    // Set the new password and remove the reset-token information.
    // The User model handles password hashing when the document is saved.
    doc.password = newPassword;
    doc.resetPasswordToken = undefined;
    doc.resetPasswordExpires = undefined;
    await doc.save();
    return doc.toJSON();
  }

  // Find the corresponding user in the in-memory collection.
  const user = users.find((item) => item.id === userId);
  if (!user) return null;

  // Hash the new password and invalidate the previous reset token.
  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.updatedAt = new Date().toISOString();
  return user;
}