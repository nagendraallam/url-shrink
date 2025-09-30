import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { generateShortCode, isValidCustomAlias, isValidUrl } from '@/lib/keyGenerator';
import { setCachedUrl } from '@/lib/redis';
import { Link } from '@/types';
import { z } from 'zod';

const createLinkSchema = z.object({
  url: z.string().url(),
  customAlias: z.string().optional(),
  expiresAt: z.string().datetime().optional(),
  title: z.string().optional(),
});

// POST /api/links - Create a new short link
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { url, customAlias, expiresAt, title } = createLinkSchema.parse(body);

    // Validate URL
    if (!isValidUrl(url)) {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    const db = await getDb();
    const linksCollection = db.collection<Link>('links');

    let shortCode: string;
    let isCustom = false;

    // Handle custom alias
    if (customAlias) {
      if (!isValidCustomAlias(customAlias)) {
        return NextResponse.json(
          { error: 'Custom alias must be 4-20 alphanumeric characters' },
          { status: 400 }
        );
      }

      // Check if custom alias already exists
      const existing = await linksCollection.findOne({ shortCode: customAlias });
      if (existing) {
        return NextResponse.json(
          { error: 'Custom alias already taken' },
          { status: 409 }
        );
      }

      shortCode = customAlias;
      isCustom = true;
    } else {
      // Generate unique short code with collision check
      let attempts = 0;
      const maxAttempts = 5;

      do {
        shortCode = generateShortCode();
        const existing = await linksCollection.findOne({ shortCode });
        if (!existing) break;
        attempts++;
      } while (attempts < maxAttempts);

      if (attempts === maxAttempts) {
        return NextResponse.json(
          { error: 'Failed to generate unique code, please try again' },
          { status: 500 }
        );
      }
    }

    // Create link document
    const newLink: Link = {
      shortCode,
      originalUrl: url,
      userId: new ObjectId(payload.userId),
      clicks: 0,
      createdAt: new Date(),
      isActive: true,
      metadata: {
        customAlias: isCustom,
        title,
      },
    };

    if (expiresAt) {
      newLink.expiresAt = new Date(expiresAt);
    }

    await linksCollection.insertOne(newLink);

    // Cache the URL in Redis (local dev only)
    await setCachedUrl(shortCode, url);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    return NextResponse.json(
      {
        shortCode,
        shortUrl: `${appUrl}/${shortCode}`,
        originalUrl: url,
        createdAt: newLink.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Create link error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/links - Get all links for authenticated user
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const db = await getDb();
    const linksCollection = db.collection<Link>('links');

    // Get pagination parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = parseInt(searchParams.get('skip') || '0');

    const userId = new ObjectId(payload.userId);
    const links = await linksCollection
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .toArray();

    const total = await linksCollection.countDocuments({ userId });

    return NextResponse.json({
      links: links.map((link) => ({
        id: link._id?.toString(),
        shortCode: link.shortCode,
        originalUrl: link.originalUrl,
        clicks: link.clicks,
        createdAt: link.createdAt,
        expiresAt: link.expiresAt,
        isActive: link.isActive,
        metadata: link.metadata,
      })),
      total,
      limit,
      skip,
    });
  } catch (error) {
    console.error('Get links error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
