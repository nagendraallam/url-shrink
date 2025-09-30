import Redis from 'ioredis';

let redis: Redis | null = null;

// Only use Redis in local development
const isLocal = process.env.NODE_ENV === 'development' && process.env.REDIS_URL;

if (isLocal) {
  redis = new Redis(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on('error', (err) => {
    console.warn('Redis connection error (falling back to direct DB):', err.message);
  });
}

export async function getCachedUrl(shortCode: string): Promise<string | null> {
  if (!redis) return null;
  
  try {
    const cached = await redis.get(`url:${shortCode}`);
    return cached;
  } catch (error) {
    console.warn('Redis get error:', error);
    return null;
  }
}

export async function setCachedUrl(shortCode: string, originalUrl: string, ttl: number = 3600): Promise<void> {
  if (!redis) return;
  
  try {
    await redis.setex(`url:${shortCode}`, ttl, originalUrl);
  } catch (error) {
    console.warn('Redis set error:', error);
  }
}

export async function deleteCachedUrl(shortCode: string): Promise<void> {
  if (!redis) return;
  
  try {
    await redis.del(`url:${shortCode}`);
  } catch (error) {
    console.warn('Redis delete error:', error);
  }
}

export default redis;
