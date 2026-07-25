async function testCreateAccountApi() {
  console.log('Testing Next.js local server /api/create-account endpoint...');
  try {
    const res = await fetch('http://localhost:6714/api/create-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'tstapi99',
        password: 'TestPassword123!',
        packageName: 'WordPressTurbolitePlan1Year',
        domain: ''
      })
    });

    const status = res.status;
    const text = await res.text();
    console.log(`API Response Status: ${status}`);
    console.log(`API Response Body: ${text}`);
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

testCreateAccountApi();
