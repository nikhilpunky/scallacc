import { NextResponse } from 'next/server';

export async function GET() {
  const SPANEL_API_URL = process.env.SPANEL_API_URL || 'https://cloud-02951c.managed-vps.net/spanel/api.php';
  const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN || 'e5ece82f0d99d79f3fa6d8ebbaf4b165caf6e158';

  const targetAccounts = [
    { name: 'USHA Kavarthapu', email: 'antarmukhanandaswami@gmail.com', username: 'antarmuk', password: 'jjjfb0tnRDA9!', package: 'WordPressTurboPlan4Year' },
    { name: 'Poreddy Adilakshmi', email: 'lakshmijanardhan929@gmail.com', username: 'lakshmij', password: 'kqyjwusxN2DA!', package: 'WordPressTurboPlan4Year' },
    { name: 'Alekha Rao Devisetty', email: 'klaaracreativeworks@gmail.com', username: 'klaaracr', password: '39kv85mmCXOE!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'A Bala Santhoshi', email: 'amujurusanthoshi@gmail.com', username: 'amujurus', password: 'qnlptglrU0GO!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'uskala sayavva', email: 'ushkalasayavva@gmail.com', username: 'ushkalas', password: 'iejsq15mV3Z9!', package: 'WordPressTurboPlan4Year' },
    { name: 'pchandrasekhar', email: 'pthsekhar@gmail.com', username: 'pthsekha', password: 'du5rxm45D0AP!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'P SURYANARAYANA', email: 'suryapalli999@gmail.com', username: 'suryapal', password: 'fgqk5r6fZ7JG!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'VVMohan kumar', email: 'vmkastronumerology@gmail.com', username: 'vmkastro', password: 'li9mo6ga96DZ!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'Rama devi', email: 'windecwindowtreatment@gmail.com', username: 'windecwi', password: 'x5tc2txbUEM8!', package: 'WordPressTurbolitePlan1Year' },
    { name: 'N B Solmon', email: 'billysolmon967@gmail.com', username: 'billysol', password: 'l4befhhhQPMF!', package: 'WordPressTurboPlan4Year' }
  ];

  const results: any[] = [];

  for (const acc of targetAccounts) {
    try {
      const postParams = new URLSearchParams({
        token: SPANEL_API_TOKEN,
        action: 'accounts/wwwacct',
        username: acc.username,
        password: acc.password,
        package: acc.package,
        quota: '10240',
        inodes: '10000',
        emails: '0',
        databases: '0'
      });
      postParams.append('permissions[email]', 'all');
      postParams.append('permissions[domain][]', 'domains');
      postParams.append('permissions[domain][]', 'redirects');

      const response = await fetch(SPANEL_API_URL, {
        method: 'POST',
        body: postParams,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const text = await response.text();
      results.push({ username: acc.username, status: response.status, response: text });
    } catch (err: any) {
      results.push({ username: acc.username, error: err.message });
    }
  }

  return NextResponse.json({ success: true, count: targetAccounts.length, results });
}
