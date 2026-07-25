import { NextResponse } from 'next/server';
import { getUser, deleteLogs } from '@/lib/db';

export async function DELETE(req: Request) {
  try {
    const { ids, username } = await req.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ success: false, error: 'No IDs provided' }, { status: 400 });
    }

    if (!username) {
      return NextResponse.json({ success: false, error: 'Username is required' }, { status: 400 });
    }

    const user = getUser(username);
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized: Only Super Admins are allowed to delete records.' }, { status: 403 });
    }

    const success = await deleteLogs(ids);
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Failed to delete logs from database' }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Delete Route Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
