import jwt, { SignOptions } from 'jsonwebtoken';
import { AuthUser } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'luxora_super_secret_jwt_key_2026_haute_horlogerie';

export function signToken(user: AuthUser): string {
  const options: SignOptions = {
    expiresIn: '7d',
  };

  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      profileId: user.profileId,
      staffId: user.staffId,
      name: user.name,
      boutiqueId: user.boutiqueId,
    },
    JWT_SECRET,
    options
  );
}

export function verifyToken(token: string): AuthUser {
  return jwt.verify(token, JWT_SECRET) as AuthUser;
}
