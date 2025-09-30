import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { Analytics, Link } from '@/types';

interface RouteParams {
  params: Promise<{
    shortCode: string;
  }>;
}

// GET /api/analytics/:shortCode - Get analytics for a link
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { shortCode } = await params;
    const db = await getDb();
    
    // Verify the link belongs to the user
    const linksCollection = db.collection<Link>('links');
    const link = await linksCollection.findOne({ shortCode });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId.toString() !== payload.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get analytics data
    const analyticsCollection = db.collection<Analytics>('analytics');
    
    // Get recent clicks (last 100)
    const recentClicks = await analyticsCollection
      .find({ shortCode })
      .sort({ timestamp: -1 })
      .limit(100)
      .toArray();

    // Aggregate statistics
    const totalClicks = link.clicks;
    
    // Get daily clicks for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyStats = await analyticsCollection
      .aggregate([
        {
          $match: {
            shortCode,
            timestamp: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$timestamp' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray();

    return NextResponse.json({
      totalClicks,
      recentClicks: recentClicks.map((click) => ({
        timestamp: click.timestamp,
        userAgent: click.userAgent,
        referer: click.referer,
      })),
      dailyStats: dailyStats.map((stat) => ({
        date: stat._id,
        clicks: stat.count,
      })),
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
