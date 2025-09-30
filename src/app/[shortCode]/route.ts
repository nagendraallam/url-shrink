import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { getCachedUrl } from '@/lib/redis';
import { hashIP } from '@/lib/keyGenerator';
import { Link, Analytics } from '@/types';

// Configure edge runtime (uncomment for production)
// export const runtime = 'edge';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    const { shortCode } = await params;

    // Try to get from cache first (local dev only)
    const cachedUrl = await getCachedUrl(shortCode);
    if (cachedUrl) {
      // Record click asynchronously (fire and forget)
      recordClick(request, shortCode).catch(console.error);
      return NextResponse.redirect(cachedUrl, 307);
    }

    // Fetch from database
    const db = await getDb();
    const linksCollection = db.collection<Link>('links');

    const link = await linksCollection.findOne({ shortCode });

    if (!link) {
      return NextResponse.redirect(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000', 307);
    }

    // Check if link is expired
    if (link.expiresAt && new Date() > link.expiresAt) {
      return NextResponse.json({ error: 'Link has expired' }, { status: 410 });
    }

    // Check if link is active
    if (!link.isActive) {
      return NextResponse.json({ error: 'Link is inactive' }, { status: 410 });
    }

    // Increment click count (atomic operation)
    await linksCollection.updateOne(
      { shortCode },
      { $inc: { clicks: 1 } }
    );

    // Record detailed analytics asynchronously
    recordClick(request, shortCode).catch(console.error);

    return NextResponse.redirect(link.originalUrl, 307);
  } catch (error) {
    console.error('Redirect error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Async function to record click analytics
async function recordClick(request: NextRequest, shortCode: string) {
  try {
    const db = await getDb();
    const analyticsCollection = db.collection<Analytics>('analytics');

    const userAgent = request.headers.get('user-agent') || undefined;
    const referer = request.headers.get('referer') || undefined;
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';

    const analyticsRecord: Analytics = {
      shortCode,
      timestamp: new Date(),
      userAgent,
      referer,
      ip: hashIP(ip),
    };

    await analyticsCollection.insertOne(analyticsRecord);
  } catch (error) {
    console.error('Analytics recording error:', error);
    // Don't throw - analytics failure shouldn't break redirects
  }
}
