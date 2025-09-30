import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { deleteCachedUrl } from '@/lib/redis';
import { Link } from '@/types';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// DELETE /api/links/:id - Delete a link
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { id } = await params;
    const db = await getDb();
    const linksCollection = db.collection<Link>('links');

    // Find and verify ownership
    const link = await linksCollection.findOne({ _id: new ObjectId(id) });
    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId.toString() !== payload.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Delete the link
    await linksCollection.deleteOne({ _id: new ObjectId(id) });

    // Remove from cache
    await deleteCachedUrl(link.shortCode);

    return NextResponse.json({ message: 'Link deleted successfully' });
  } catch (error) {
    console.error('Delete link error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/links/:id - Get a specific link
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

    const { id } = await params;
    const db = await getDb();
    const linksCollection = db.collection<Link>('links');

    const link = await linksCollection.findOne({ _id: new ObjectId(id) });
    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId.toString() !== payload.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json({
      id: link._id?.toString(),
      shortCode: link.shortCode,
      originalUrl: link.originalUrl,
      clicks: link.clicks,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
      isActive: link.isActive,
      metadata: link.metadata,
    });
  } catch (error) {
    console.error('Get link error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
