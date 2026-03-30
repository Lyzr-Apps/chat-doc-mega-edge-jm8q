import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware, getCurrentUserId } from 'lyzr-architect';

import getChatSessionModel from '@/models/ChatSession';

export const GET = authMiddleware(async (req: NextRequest) => {
  try {
    const ChatSession = await getChatSessionModel();
    const sessions = await ChatSession.find().sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ success: true, data: sessions });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
});

export const POST = authMiddleware(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const ChatSession = await getChatSessionModel();
    const session = await ChatSession.create({
      ...body,
      owner_user_id: getCurrentUserId(),
    });
    return NextResponse.json({ success: true, data: session }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create session' },
      { status: 500 }
    );
  }
});
