import { NextResponse } from 'next/server';
import { saveLog } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const createdBy = data.createdBy || 'system';
    
    const insertedId = await saveLog(data, createdBy);

    return NextResponse.json({ success: true, id: insertedId });
  } catch (error: any) {
    console.error('File DB Save Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
