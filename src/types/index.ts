import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  email: string;
  password: string;
  createdAt: Date;
}

export interface Link {
  _id?: ObjectId;
  shortCode: string;
  originalUrl: string;
  userId: ObjectId;
  clicks: number;
  createdAt: Date;
  expiresAt?: Date;
  isActive: boolean;
  metadata: {
    customAlias: boolean;
    title?: string;
  };
}

export interface Analytics {
  _id?: ObjectId;
  shortCode: string;
  timestamp: Date;
  userAgent?: string;
  referer?: string;
  country?: string;
  ip: string; // Hashed for privacy
}

export interface JWTPayload {
  userId: string;
  email: string;
}

export interface CreateLinkRequest {
  url: string;
  customAlias?: string;
  expiresAt?: string;
  title?: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}
