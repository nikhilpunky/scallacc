import { NextResponse } from 'next/server';
import { getLogs } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { 
      token: clientToken, 
      domain, 
      username, 
      password, 
      packageName,
      quota = 10240, 
      inodes = 10000 
    } = await req.json();

    const trimmedDomain = typeof domain === 'string' ? domain.trim() : '';
    const trimmedUsername = typeof username === 'string' ? username.trim() : '';

    // Strict duplicate check against database logs
    const existingLogs = await getLogs();
    
    if (trimmedDomain && trimmedDomain !== '.') {
      const normalizedDomain = trimmedDomain.toLowerCase();
      const duplicateDomain = existingLogs.find(
        (log) => log.domain && log.domain.trim().toLowerCase() === normalizedDomain && log.spanelStatus !== 'failed'
      );
      if (duplicateDomain) {
        return NextResponse.json({
          success: false,
          error: `Duplicate Error: Account with domain '${trimmedDomain}' already exists in the archive.`
        }, { status: 400 });
      }
    }

    if (trimmedUsername) {
      const normalizedUsername = trimmedUsername.toLowerCase();
      const duplicateUsername = existingLogs.find(
        (log) => log.username && log.username.trim().toLowerCase() === normalizedUsername && log.spanelStatus !== 'failed'
      );
      if (duplicateUsername) {
        return NextResponse.json({
          success: false,
          error: `Duplicate Error: Username '${trimmedUsername}' is already taken in the archive.`
        }, { status: 400 });
      }
    }

    const token = clientToken || process.env.SPANEL_API_TOKEN;

    if (!token) {
      return NextResponse.json({ success: false, error: 'SPanel API Token is required' }, { status: 400 });
    }

    const postDataParams: any = {
      token,
      action: 'accounts/wwwacct',
      username: trimmedUsername,
      password,
      quota: quota.toString(),
      inodes: inodes.toString(),
      emails: '0',
      databases: '0',
    };

    if (trimmedDomain && trimmedDomain !== '.') {
      postDataParams['domain'] = trimmedDomain;
    }

    if (packageName) {
      postDataParams['package'] = packageName;
    }

    const postData = new URLSearchParams(postDataParams);

    // Add permissions (based on user's PHP array structure, we need to map it to string or nested query)
    // SPanel often accepts flat query params or JSON. The PHP snippet used http_build_query which handles arrays.
    // For simplicity and based on the snippet, I'll add the basic permissions.
    postData.append('permissions[email]', 'all');
    postData.append('permissions[domain][]', 'domains');
    postData.append('permissions[domain][]', 'redirects');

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
      console.error('Failed to parse SPanel response:', result);
      return NextResponse.json({ success: false, error: 'Invalid response from SPanel API', raw: result }, { status: 500 });
    }

    console.log('SPanel API Raw Response:', result);

    if (data.result === 'success' || data.status === 'success') {
      return NextResponse.json({ success: true, data });
    } else {
      let errorMessage = 'SPanel account creation failed';
      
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
    console.error('SPanel Error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
