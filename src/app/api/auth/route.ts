import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    
    if (!username || !password) {
      return NextResponse.json({ success: false, error: 'Username and password are required' }, { status: 400 });
    }

    const user = getUser(username);
    
    if (user && user.password === password) {
      return NextResponse.json({
        success: true,
        user: {
          username: user.username,
          role: user.role,
          displayName: user.displayName
        }
      });
    }
    
    return NextResponse.json({ success: false, error: 'Invalid username or password' }, { status: 401 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
