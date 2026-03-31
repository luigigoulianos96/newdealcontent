import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import type { AuthLoginResponse, User } from '@newdeal/shared';

import { getApiEnv } from '../../config/env';
import { ensureMongoConnection } from '../../config/mongo';
import { UserModel } from '../../models';
import type { AuthenticatedUser } from '../../types/auth';

interface JwtPayload {
  sub: string;
  email: string;
  role: User['role'];
  fullName: string;
}

function toPublicUser(user: {
  _id: unknown;
  email: string;
  fullName: string;
  role: User['role'];
  isActive: boolean;
  instagramHandle?: string;
  createdAt: Date;
  updatedAt: Date;
}): User {
  return {
    id: String(user._id),
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    instagramHandle: user.instagramHandle,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function signAccessToken(user: AuthenticatedUser): string {
  const env = getApiEnv();
  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): AuthenticatedUser {
  const env = getApiEnv();
  const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;

  return {
    id: decoded.sub,
    email: decoded.email,
    role: decoded.role,
    fullName: decoded.fullName,
  };
}

export async function loginWithEmailPassword(
  email: string,
  password: string,
): Promise<AuthLoginResponse> {
  await ensureMongoConnection();

  const normalizedEmail = email.trim().toLowerCase();
  const user = await UserModel.findOne({ email: normalizedEmail, isActive: true })
    .select('+passwordHash')
    .exec();

  if (!user) {
    throw new Error('Invalid credentials.');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new Error('Invalid credentials.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const authUser: AuthenticatedUser = {
    id: String(user._id),
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  };

  const token = signAccessToken(authUser);
  const env = getApiEnv();

  return {
    accessToken: token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
    user: toPublicUser(user),
  };
}

export async function getCurrentUser(userId: string): Promise<User | null> {
  await ensureMongoConnection();
  const user = await UserModel.findOne({ _id: userId, isActive: true }).exec();
  return user ? toPublicUser(user) : null;
}
