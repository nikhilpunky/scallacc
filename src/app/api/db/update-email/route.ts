import { NextResponse } from 'next/server';
import { updateEmailStatus } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { id, emailStatus } = await req.json();
    
    if (!id || !emailStatus) {
      return NextResponse.json({ success: false, error: 'id and emailStatus are required' }, { status: 400 });
    }

    const success = updateEmailStatus(id, emailStatus);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Record not found or database update failed' }, { status: 404 });
    }
  } catch (error: any) {
    console.error('File DB Update Email Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
