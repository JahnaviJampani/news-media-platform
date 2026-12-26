import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { USER_ROLES } from '../config/constants.js';

// Defines the structure, validation rules, and authentication-related
// behavior for user documents stored in MongoDB.
const userSchema = new mongoose.Schema(
  {
    // Stores the user's full name.
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
    },

    // Stores the user's email address.
    // Converts it to lowercase and prevents duplicate email registrations.
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Stores the user's password securely as a bcrypt hash.
    // Password is required only when the account is not linked to Google.
    // select: false excludes the password from query results by default.
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      minlength: [6, 'Password must be at least 6 characters.'],
      select: false,
    },

    // Stores the Google account ID for users who authenticate through Google.
    // Sparse indexing allows multiple users to have no Google ID.
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },

    // Defines the user's access role, such as reader or administrator.
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'user',
    },

    // Stores the hashed password-reset token.
    // Excluded from query results by default.
    resetPasswordToken: {
      type: String,
      select: false,
    },

    // Stores the expiration date of the password-reset token.
    // Excluded from query results by default.
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps.
    timestamps: true,

    // Removes sensitive and MongoDB-specific fields from serialized user data.
    toJSON: {
      transform(_doc, ret) {
        // Exposes MongoDB's _id as a regular id property.
        ret.id = ret._id.toString();

        delete ret._id;
        delete ret.__v;

        // Prevents password and password-reset information from being exposed.
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;

        return ret;
      },
    },
  }
);

// Runs before saving a user document.
// Hashes the password only when it has been modified and is not empty.
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;

  // Generates a salt and hashes the password using bcrypt.
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compares a candidate password with the stored bcrypt hash.
// Returns false when the user does not have a password.
userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

// Reuses the existing User model if already registered;
// otherwise, creates a new model using the user schema.
const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;