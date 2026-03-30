import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from 'lyzr-architect';

import getChatSessionModel from '@/models/ChatSession';

export const GET = authMiddleware(async (req: NextRequest, context: any) => {
  try {
    const { id } = await context.params;
    const ChatSession = await getChatSessionModel();
    const session = await ChatSession.findById(id).lean();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: session });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch session' },
      { status: 500 }
    );
  }
});

export const PUT = authMiddleware(async (req: NextRequest, context: any) => {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const ChatSession = await getChatSessionModel();
    const session = await ChatSession.findByIdAndUpdate(id, body, { new: true }).lean();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: session });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update session' },
      { status: 500 }
    );
  }
});

export const DELETE = authMiddleware(async (req: NextRequest, context: any) => {
  try {
    const { id } = await context.params;
    const ChatSession = await getChatSessionModel();
    const session = await ChatSession.findByIdAndDelete(id);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete session' },
      { status: 500 }
    );
  }
});
