const fetch = require('node:fetch'); // Node 18+ has global fetch, but we can import/use global fetch directly in Node 18+.

async function runTest() {
  const PORT = 6714;
  const baseUrl = `http://localhost:${PORT}`;
  
  // 1. Generate unique username & domain
  const rand = Math.floor(Math.random() * 100000);
  const username = `tstchg${rand}`.slice(0, 8); // username must be max 8 chars
  const domain = `${username}.deploidx.com`;
  const password = `Pass${rand}!123`;
  
  console.log(`\n=== 1. Creating Testing Account on SPanel ===`);
  console.log(`Username: ${username}`);
  console.log(`Domain: ${domain}`);
  
  let createRes;
  try {
    createRes = await fetch(`${baseUrl}/api/create-account`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        domain,
        password,
        packageName: 'WordPressTurbolitePlan1Year'
      })
    });
  } catch (err) {
    console.error(`Fetch error during create-account:`, err);
    process.exit(1);
  }
  
  const createData = await createRes.json();
  console.log('Create Response:', createData);
  
  if (!createData.success) {
    console.error('Failed to create account on SPanel.');
    process.exit(1);
  }
  
  console.log(`\n=== 2. Saving Created Account to Local SQLite Database ===`);
  const saveRes = await fetch(`${baseUrl}/api/db/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: `${username}@example.com`,
      clientName: `Test Client ${rand}`,
      panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
      username,
      password,
      serverIp: '213.163.199.230',
      yourWebsite: domain,
      domain: domain,
      phone: '1234567890',
      spanelStatus: 'success',
      mangoName: '1 Year Wordpress Hosting',
      createdBy: 'superadmin'
    })
  });
  
  const saveData = await saveRes.json();
  console.log('Save DB Response:', saveData);
  
  if (!saveData.success || !saveData.id) {
    console.error('Failed to save account to local database.');
    process.exit(1);
  }
  
  const dbId = saveData.id;
  
  // Let's verify it is in the database now
  console.log(`\n=== 3. Verifying Saved Account in Database ===`);
  const listRes = await fetch(`${baseUrl}/api/db/list?latest=true`);
  const listData = await listRes.json();
  const dbAccount = listData.data.find(log => log.id === dbId);
  
  if (!dbAccount) {
    console.error('Could not find the saved account in database.');
    process.exit(1);
  }
  console.log('Found account in DB:', { id: dbAccount.id, username: dbAccount.username, domain: dbAccount.domain });
  
  // 4. Try changing the domain name
  const newDomain = `new${username}.deploidx.com`;
  console.log(`\n=== 4. Changing Domain Name via API Route ===`);
  console.log(`New Domain: ${newDomain}`);
  
  const changeRes = await fetch(`${baseUrl}/api/change-domain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: dbId,
      username: username,
      domain: newDomain
    })
  });
  
  const changeData = await changeRes.json();
  console.log('Change Domain Response:', changeData);
  
  if (!changeData.success) {
    console.error('Failed to change domain name via API.');
    process.exit(1);
  }
  
  // 5. Check if the domain name is really changed in the database
  console.log(`\n=== 5. Verifying Domain Name Updated in Database ===`);
  const listResAfter = await fetch(`${baseUrl}/api/db/list?latest=true`);
  const listDataAfter = await listResAfter.json();
  const dbAccountAfter = listDataAfter.data.find(log => log.id === dbId);
  
  if (!dbAccountAfter) {
    console.error('Could not find the account in database after change.');
    process.exit(1);
  }
  
  console.log('Account in DB after change:', { id: dbAccountAfter.id, username: dbAccountAfter.username, domain: dbAccountAfter.domain, yourWebsite: dbAccountAfter.yourWebsite });
  
  if (dbAccountAfter.domain === newDomain && dbAccountAfter.yourWebsite === newDomain) {
    console.log('\nSUCCESS: Domain name successfully changed on server and updated in SQLite database!');
  } else {
    console.error(`\nFAILURE: Domain name did not match. Expected "${newDomain}", got "${dbAccountAfter.domain}"`);
    process.exit(1);
  }
}

runTest();
