import { NextResponse } from 'next/server';
import { updateWpInstalled } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { id, wpInstalled } = await req.json();
    
    if (!id || wpInstalled === undefined) {
      return NextResponse.json({ success: false, error: 'id and wpInstalled are required' }, { status: 400 });
    }

    const success = updateWpInstalled(id, wpInstalled);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Record not found or database update failed' }, { status: 404 });
    }
  } catch (error: any) {
    console.error('File DB Update WordPress Installed Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
