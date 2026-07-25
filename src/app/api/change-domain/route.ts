import { NextResponse } from 'next/server';
import { updateAccountDomain } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { id, username, domain, token: clientToken } = await req.json();

    if (!id || !username || !domain) {
      return NextResponse.json({ success: false, error: 'id, username, and domain are required' }, { status: 400 });
    }

    const token = clientToken || process.env.SPANEL_API_TOKEN;

    if (!token) {
      return NextResponse.json({ success: false, error: 'SPanel API Token is required' }, { status: 400 });
    }

    const postData = new URLSearchParams({
      token,
      action: 'accounts/changedomain',
      username,
      domain,
    });

    const response = await fetch(process.env.SPANEL_API_URL!, {
      method: 'POST',
      body: postData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const result = await response.text();
    let data;
    try {
      data = JSON.parse(result);
    } catch (e) {
      console.error('Failed to parse SPanel change domain response:', result);
      return NextResponse.json({ success: false, error: 'Invalid response from SPanel API', raw: result }, { status: 500 });
    }

    console.log('SPanel API Change Domain Raw Response:', result);

    if (data.result === 'success' || data.status === 'success') {
      const dbSuccess = updateAccountDomain(id, domain);
      if (dbSuccess) {
        return NextResponse.json({ success: true, data });
      } else {
        return NextResponse.json({ success: false, error: 'Domain changed on server, but database update failed.' }, { status: 500 });
      }
    } else {
      let errorMessage = 'SPanel change domain failed';
      
      if (typeof data.msg === 'string') {
        errorMessage = data.msg;
      } else if (typeof data.msg === 'object' && data.msg !== null) {
        errorMessage = Object.values(data.msg).join(' ');
      } else if (Array.isArray(data.message)) {
        errorMessage = data.message.join(' ');
      } else if (typeof data.message === 'string') {
        errorMessage = data.message;
      }

      // Strip HTML tags from the message
      errorMessage = errorMessage.replace(/<[^>]*>?/gm, '');

      return NextResponse.json({ success: false, error: errorMessage, details: data }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Change Domain Error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
