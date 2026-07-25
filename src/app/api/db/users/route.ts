import { NextResponse } from 'next/server';
import { getUsers, createUser } from '@/lib/db';

export async function GET() {
  try {
    const users = getUsers();
    return NextResponse.json({ success: true, data: users });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { username, password, role, displayName } = await req.json();
    
    if (!username || !password || !role || !displayName) {
      return NextResponse.json({ success: false, error: 'All fields are required' }, { status: 400 });
    }

    if (role !== 'super_admin' && role !== 'reseller') {
      return NextResponse.json({ success: false, error: 'Invalid user role' }, { status: 400 });
    }

    const success = createUser(username, password, role, displayName);
    if (success) {
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false, error: 'Username already exists or database error' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
