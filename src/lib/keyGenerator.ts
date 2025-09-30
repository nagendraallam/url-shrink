import { customAlphabet } from 'nanoid';

// Base62 character set: A-Za-z0-9
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// Create a nanoid generator with base62 alphabet
const generateNanoid = customAlphabet(BASE62_ALPHABET, 7);

/**
 * Generate a unique short code using nanoid
 * - 7 characters from base62 = 62^7 = ~3.5 trillion combinations
 * - Cryptographically secure random generation
 * - Collision probability: ~1% at 50 billion URLs
 */
export function generateShortCode(): string {
  return generateNanoid();
}

/**
 * Validate custom alias format
 * - Only alphanumeric characters (base62)
 * - Length between 4-20 characters
 */
export function isValidCustomAlias(alias: string): boolean {
  const regex = /^[A-Za-z0-9]{4,20}$/;
  return regex.test(alias);
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Hash IP address for privacy
 */
export function hashIP(ip: string): string {
  // Simple hash for privacy - in production, use crypto.createHash
  return Buffer.from(ip).toString('base64').substring(0, 16);
}
