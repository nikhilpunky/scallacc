import { NextResponse } from 'next/server';
import { getLogs, getLatestLogs } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const createdBy = searchParams.get('createdBy') || undefined;
    const latest = searchParams.get('latest') === 'true';

    let records;
    if (latest) {
      records = await getLatestLogs(createdBy);
    } else {
      records = await getLogs(createdBy);
    }
    
    // Sort records by createdAt descending (newest first)
    const sortedRecords = [...records].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return NextResponse.json({ success: true, data: sortedRecords });
  } catch (error: any) {
    console.error('Database Fetch Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
