'use client';

import { useState, useEffect } from 'react';
import { read, utils } from 'xlsx';
import DashboardGuard from '@/components/DashboardGuard';

export default function Home() {
  return (
    <DashboardGuard allowedRole="reseller">
      <HomeContent />
    </DashboardGuard>
  );
}

function HomeContent() {
  const [user, setUser] = useState<any>(null);
  const [adminTab, setAdminTab] = useState<'provision' | 'created'>('provision');
  const [latestLogs, setLatestLogs] = useState<any[]>([]);
  const [allLogs, setAllLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Created Accounts specific filters
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterTemplate, setFilterTemplate] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [filterWp, setFilterWp] = useState('');

  // Change Domain states
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [domainTargetAccount, setDomainTargetAccount] = useState<any>(null);
  const [newDomainName, setNewDomainName] = useState('');
  const [changeDomainLoading, setChangeDomainLoading] = useState(false);
  const [changeDomainStatus, setChangeDomainStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  const handleCopy = (text: string, label: string) => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(null), 2000);
    }
  };

  const handleWpInstalledToggle = async (id: string, checked: boolean) => {
    // Optimistic UI update
    const updateLogs = (logs: any[]) =>
      logs.map(log => (log.id === id ? { ...log, wpInstalled: checked ? 1 : 0 } : log));

    setLatestLogs(prev => updateLogs(prev));
    setAllLogs(prev => updateLogs(prev));

    try {
      const res = await fetch('/api/db/update-wp-installed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, wpInstalled: checked }),
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error || 'Failed to update WordPress status');
        // Revert UI on failure
        const revertLogs = (logs: any[]) =>
          logs.map(log => (log.id === id ? { ...log, wpInstalled: checked ? 0 : 1 } : log));
        setLatestLogs(prev => revertLogs(prev));
        setAllLogs(prev => revertLogs(prev));
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating WordPress status');
      // Revert UI on failure
      const revertLogs = (logs: any[]) =>
        logs.map(log => (log.id === id ? { ...log, wpInstalled: checked ? 0 : 1 } : log));
      setLatestLogs(prev => revertLogs(prev));
      setAllLogs(prev => revertLogs(prev));
    }
  };

  // Dedicated Import Existing tab states
  const [importLoading, setImportLoading] = useState(false);
  const [importBulkData, setImportBulkData] = useState<any[]>([]);
  const [importRawText, setImportRawText] = useState('');
  const [importProcessingIndex, setImportProcessingIndex] = useState<number | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [importAssignedPlanBulk, setImportAssignedPlanBulk] = useState('1 Year Wordpress Hosting');

  // Single Existing Form State
  const [importForm, setImportForm] = useState({
    to: '',
    clientName: '',
    username: '',
    password: '',
    domain: '',
    phone: '',
    selectedPlan: '1 Year Wordpress Hosting',
  });

  const [stats, setStats] = useState({
    successful: 0,
    failed: 0,
  });

  // Provisioner states
  const [loading, setLoading] = useState(false);
  const [quickInput, setQuickInput] = useState('');
  const [bulkData, setBulkData] = useState<any[]>([]);
  const [rawBulkText, setRawBulkText] = useState('');
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);
  const [bulkStepMessage, setBulkStepMessage] = useState<string>('');
  const [provisionStatus, setProvisionStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  const [formData, setFormData] = useState({
    to: '',
    clientName: '',
    panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
    username: '',
    password: '',
    serverIp: '213.163.199.230',
    yourWebsite: 'deploidx.com',
    domain: '',
    phone: '',
    selectedPlan: '1 Year Wordpress Hosting',
  });

  // Load User and Admin Data
  useEffect(() => {
    const storedUser = localStorage.getItem('reseller_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 1. Fetch latest distinct account states for calculations & failed accounts
      const resLatest = await fetch('/api/db/list?latest=true');
      const dataLatest = await resLatest.json();
      
      // 2. Fetch raw audit history
      const resAll = await fetch('/api/db/list');
      const dataAll = await resAll.json();

      if (dataLatest.success && dataAll.success) {
        setLatestLogs(dataLatest.data);
        setAllLogs(dataAll.data);
        
        let successful = 0;
        let failed = 0;
        
        dataLatest.data.forEach((log: any) => {
          if (log.spanelStatus === 'success') {
            successful++;
          } else if (log.spanelStatus === 'failed') {
            failed++;
          }
        });

        setStats({
          successful,
          failed,
        });
      }
    } catch (err) {
      console.error('Failed to fetch stats and logs:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('reseller_auth');
    localStorage.removeItem('reseller_user');
    window.location.reload();
  };

  const normalizeRow = (row: any) => {
    if (!row) return {};
    
    if (Array.isArray(row)) {
      if (row.length === 4) {
        return {
          name: row[0],
          email: row[1],
          phone: row[2],
          plan: row[3],
        };
      }
      if (row.length === 6) {
        return {
          name: row[0],
          email: row[1],
          phone: row[2],
          domain: row[3],
          username: row[4],
          password: row[5],
        };
      }
      if (row.length === 7) {
        return {
          name: row[0],
          email: row[1],
          phone: row[2],
          domain: row[4],
          username: row[5],
          password: row[6],
        };
      }
      return {
        name: row[0],
        email: row[1],
        phone: row[2],
        domain: row[3],
        username: row[4],
        password: row[5],
      };
    }

    const getVal = (keys: string[]) => {
      for (const k of keys) {
        if (row[k] !== undefined) return row[k];
      }
      return '';
    };

    const name = getVal(['Name', 'name', 'Client Name', 'clientName', 'ClientName', 'client_name', 'Client name']);
    const email = getVal(['Email', 'email', 'Email ID', 'emailId', 'EmailId', 'email_id', 'Email id', 'to']);
    const phone = getVal(['Phone', 'phone', 'Phone Number', 'phoneNumber', 'PhoneNumber', 'phone_number', 'Phone number', 'Mobile', 'mobile', 'Mobile Number', 'mobileNumber']);
    const plan = getVal(['Hosting Plan', 'hostingPlan', 'HostingPlan', 'hosting_plan', 'Hosting plan', 'Mango Name', 'mangoName', 'MangoName', 'Plan', 'plan', 'selectedPlan']);
    const domain = getVal(['Domain', 'domain', 'Domain Name', 'domainName', 'DomainName', 'domain_name', 'Domain name']);
    const username = getVal(['Username', 'username', 'User Name', 'userName', 'UserName', 'user_name', 'User name']);
    const password = getVal(['Password', 'password']);

    const keys = Object.keys(row);
    const hasEmptyKeys = keys.some(k => k.startsWith('__EMPTY'));
    if (hasEmptyKeys) {
      const sortedCols = keys.sort((a, b) => {
        const numA = a === '__EMPTY' ? 0 : parseInt(a.replace('__EMPTY_', ''), 10);
        const numB = b === '__EMPTY' ? 0 : parseInt(b.replace('__EMPTY_', ''), 10);
        return numA - numB;
      });
      const colVals = sortedCols.map(k => row[k]);
      if (colVals.length === 4) {
        return { name: colVals[0], email: colVals[1], phone: colVals[2], plan: colVals[3] };
      }
      if (colVals.length === 6) {
        return { name: colVals[0], email: colVals[1], phone: colVals[2], domain: colVals[3], username: colVals[4], password: colVals[5] };
      }
      if (colVals.length === 7) {
        return { name: colVals[0], email: colVals[1], phone: colVals[2], domain: colVals[4], username: colVals[5], password: colVals[6] };
      }
    }

    return { name, email, phone, plan, domain, username, password };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const wb = read(data, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const json = utils.sheet_to_json(ws);
        
        if (json.length === 0) {
          setProvisionStatus({ type: 'error', message: 'The uploaded file is empty.' });
          return;
        }

        setBulkData(json.map(normalizeRow));
        setProvisionStatus({ type: 'success', message: `Imported ${json.length} accounts from Excel.` });
      } catch (err: any) {
        console.error('Excel Parsing Error:', err);
        setProvisionStatus({ type: 'error', message: 'Failed to parse Excel file: ' + err.message });
      }
    };
    reader.onerror = (err) => {
      setProvisionStatus({ type: 'error', message: 'Failed to read file.' });
    };
    reader.readAsArrayBuffer(file);
  };

  const handleParseBulkText = () => {
    if (!rawBulkText.trim()) return;
    
    const lines = rawBulkText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const parsedRecords: any[] = [];

    for (const line of lines) {
      let parts: string[] = [];
      if (line.includes('\t')) {
        parts = line.split('\t');
      } else if (line.includes(',')) {
        parts = line.split(',');
      } else if (line.includes(';')) {
        parts = line.split(';');
      } else {
        parts = line.split(/\s+/);
      }

      parts = parts.map(p => p.trim()).filter(p => p.length > 0);
      if (parts.length < 2) continue;

      let email = '';
      let phone = '';
      let domain = '';
      let plan = '';
      let name = '';
      let username = '';

      const hasTabs = line.includes('\t');
      if (hasTabs && parts.length >= 4) {
        name = parts[0];
        email = parts[1];
        phone = parts[2];
        plan = parts[3];
      } else {
        const remainingParts: string[] = [];
        for (const part of parts) {
          if (part.includes('@')) {
            email = part.replace(/[<>]/g, '');
          } else if (part.replace(/[^\d]/g, '').length >= 10 && !part.includes('.')) {
            phone = part;
          } else if (part.includes('.') && !part.startsWith('₹') && isNaN(Number(part))) {
            domain = part;
          } else if (
            part.toLowerCase().includes('year') || 
            part.toLowerCase().includes('plan') || 
            part.toLowerCase().includes('hosting') || 
            part.startsWith('₹') || 
            part.toLowerCase().includes('wordpress')
          ) {
            plan = part;
          } else {
            remainingParts.push(part);
          }
        }

        if (remainingParts.length > 0) {
          name = remainingParts[0];
          if (remainingParts.length > 1) {
            username = remainingParts[1];
          }
        }
      }

      if (email) {
        parsedRecords.push({
          name: name || email.split('@')[0],
          email: email,
          domain: domain || '',
          phone: phone || '',
          'Mango Name': plan || '1 Year Wordpress Hosting',
          username: username || '',
        });
      }
    }

    if (parsedRecords.length === 0) {
      setProvisionStatus({ type: 'error', message: 'No valid accounts could be parsed from the text.' });
      return;
    }

    setBulkData(prev => [...prev, ...parsedRecords]);
    setRawBulkText('');
    setProvisionStatus({ type: 'success', message: `Successfully parsed and queued ${parsedRecords.length} accounts!` });
  };

  const handleParseQuickInputSingle = () => {
    if (!quickInput.trim()) return;
    
    const parts = quickInput.split(/\s+/).filter(p => p.trim());
    const emailIndex = parts.findIndex(p => p.includes('@'));
    
    if (emailIndex !== -1) {
      let email = parts[emailIndex].replace(/[<>]/g, '').replace(/,$/, '');
      
      let remainingParts = [...parts.slice(0, emailIndex), ...parts.slice(emailIndex + 1)];
      let phoneIndex = remainingParts.findIndex(p => p.replace(/[^\d]/g, '').length >= 10);
      
      let phone = '';
      if (phoneIndex !== -1) {
        phone = remainingParts[phoneIndex];
        remainingParts.splice(phoneIndex, 1);
      }
      
      let name = remainingParts.join(' ')
        .replace(/^(name|client|customer|user):\s*/i, '')
        .replace(/^(phone|mobile|tel|contact|whatsapp):\s*/i, '')
        .trim();

      const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z]/g, '');
      const customUsername = emailPrefix.slice(0, 5).toLowerCase();
      const randomPass = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';
      
      setFormData(prev => ({
        ...prev,
        to: email,
        clientName: name,
        username: customUsername,
        password: randomPass,
        phone: phone,
        domain: ''
      }));
      setQuickInput('');
      setProvisionStatus({ type: 'success', message: 'Successfully parsed and filled Single Account form!' });
    } else {
      setProvisionStatus({ type: 'error', message: 'Could not find a valid email address in the pasted text.' });
    }
  };

  const handleParseQuickInputBulk = () => {
    if (!quickInput.trim()) return;
    
    const lines = quickInput.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const parsedRecords: any[] = [];

    for (const line of lines) {
      let parts: string[] = [];
      const hasTabs = line.includes('\t');
      
      if (hasTabs) {
        parts = line.split('\t');
      } else if (line.includes(',')) {
        parts = line.split(',');
      } else if (line.includes(';')) {
        parts = line.split(';');
      } else {
        parts = line.split(/\s+/);
      }

      parts = parts.map(p => p.trim()).filter(p => p.length > 0);
      if (parts.length < 2) continue;

      let email = '';
      let phone = '';
      let domain = '';
      let plan = '';
      let name = '';
      let username = '';

      if (hasTabs && parts.length >= 4) {
        name = parts[0];
        email = parts[1];
        phone = parts[2];
        plan = parts[3];
      } else {
        const remainingParts: string[] = [];
        for (const part of parts) {
          if (part.includes('@')) {
            email = part.replace(/[<>]/g, '');
          } else if (part.replace(/[^\d]/g, '').length >= 10 && !part.includes('.')) {
            phone = part;
          } else if (part.includes('.') && !part.startsWith('₹') && isNaN(Number(part))) {
            domain = part;
          } else if (
            part.toLowerCase().includes('year') || 
            part.toLowerCase().includes('plan') || 
            part.toLowerCase().includes('hosting') || 
            part.startsWith('₹') || 
            part.toLowerCase().includes('wordpress')
          ) {
            plan = part;
          } else {
            remainingParts.push(part);
          }
        }

        if (remainingParts.length > 0) {
          name = remainingParts[0];
          if (remainingParts.length > 1) {
            username = remainingParts[1];
          }
        }
      }

      if (email) {
        parsedRecords.push({
          name: name || email.split('@')[0],
          email: email,
          domain: domain || '',
          phone: phone || '',
          'Mango Name': plan || '1 Year Wordpress Hosting',
          username: username || '',
        });
      }
    }

    if (parsedRecords.length === 0) {
      setProvisionStatus({ type: 'error', message: 'No valid accounts could be parsed from the text.' });
      return;
    }

    setBulkData(prev => [...prev, ...parsedRecords]);
    setQuickInput('');
    setProvisionStatus({ type: 'success', message: `Successfully parsed and queued ${parsedRecords.length} accounts as bulk!` });
  };

  const processAccount = async (
    accountData: any, 
    batchId: string | null = null, 
    forceExisting: boolean = false, 
    overrideCreator: string | null = null
  ) => {
    const email = accountData.email || accountData.Email || accountData.to;
    const name = accountData.name || accountData.Name || accountData.clientName || accountData.ClientName;
    const phone = accountData.phone || accountData.Phone || accountData.Mobile || formData.phone;
    const mangoName = accountData.plan || accountData['Mango Name'] || accountData.mangoName || accountData.selectedPlan || formData.selectedPlan || '';
    
    // Check if the email ID already exists as a successful/paid account in the DB
    const emailLower = (email || '').trim().toLowerCase();
    if (emailLower) {
      setBulkStepMessage(`Checking database for duplicate email ID '${emailLower}'...`);
      const existingEmailLog = allLogs.find(log => 
        log.spanelStatus === 'success' && 
        (log.to || '').trim().toLowerCase() === emailLower
      );
      if (existingEmailLog) {
        console.log(`[BYPASS] Email ID '${emailLower}' already exists in the system as a successful/paid account. Skipping account creation.`);
        setBulkStepMessage(`Skipped: '${emailLower}' already exists as a paid hosting account.`);
        await new Promise(resolve => setTimeout(resolve, 3000));
        return true;
      }
    }

    let packageName = '';
    if (mangoName.toLowerCase().includes('4 year') || mangoName.toLowerCase().includes('4-year')) {
      packageName = 'WordPressTurboPlan4Year';
    } else if (mangoName.toLowerCase().includes('1 year') || mangoName.toLowerCase().includes('1-year')) {
      packageName = 'WordPressTurbolitePlan1Year';
    }
    
    const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z]/g, '');
    const customUsername = emailPrefix.slice(0, 5).toLowerCase();
    const randomPass = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';
    
    const currentPayload = {
      ...formData,
      to: email,
      clientName: name || emailPrefix || 'Client',
      username: accountData.username || accountData.Username || customUsername,
      password: accountData.password || accountData.Password || randomPass,
      domain: (accountData.domain !== undefined ? (typeof accountData.domain === 'string' ? accountData.domain.trim() : '') : (accountData.Domain !== undefined ? (typeof accountData.Domain === 'string' ? accountData.Domain.trim() : '') : (formData.domain || '').trim())),
      phone: phone
    };

    // Client-side duplicate check
    setBulkStepMessage(`Checking duplicate domain '${currentPayload.domain}' & username '${currentPayload.username}'...`);
    const checkDuplicate = (domainName: string, userName: string) => {
      const normDomain = (domainName || '').trim().toLowerCase();
      const normUser = (userName || '').trim().toLowerCase();

      const dup = allLogs.find(log => {
        if (log.spanelStatus === 'failed') return false;
        const logDomain = (log.domain || '').trim().toLowerCase();
        const logUser = (log.username || '').trim().toLowerCase();
        
        if (normDomain && normDomain !== '.' && logDomain === normDomain) {
          return true;
        }
        if (normUser && logUser === normUser) {
          return true;
        }
        return false;
      });
      return dup;
    };

    const duplicate = checkDuplicate(currentPayload.domain, currentPayload.username);
    if (duplicate) {
      setBulkStepMessage(`Duplicate Error: '${duplicate.domain || duplicate.username}' already exists.`);
      await new Promise(resolve => setTimeout(resolve, 3000));
      throw new Error(`Duplicate Error: '${duplicate.domain || duplicate.username}' already exists in archive.`);
    }

    let spanelStatus = 'success';
    let spanelError = '';
    let dynamicIp = currentPayload.serverIp;
    let autoDomain = '';

    if (!forceExisting) {
      try {
        setBulkStepMessage(`SPanel: Creating account for ${currentPayload.username} (${currentPayload.domain})...`);
        const accountRes = await fetch('/api/create-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain: currentPayload.domain,
            username: currentPayload.username,
            password: currentPayload.password,
            packageName: packageName
          }),
        });
        const accountResult = await accountRes.json();
        
        if (!accountResult.success) {
          spanelStatus = 'failed';
          spanelError = accountResult.error;
          setBulkStepMessage(`SPanel Error: ${spanelError}`);
          await new Promise(resolve => setTimeout(resolve, 3000));
          if (accountResult.error && accountResult.error.includes('Duplicate Error:')) {
            throw new Error(accountResult.error);
          }
        } else {
          dynamicIp = accountResult.data?.data?.ip || dynamicIp;
          autoDomain = accountResult.data?.data?.domain || '';
          setBulkStepMessage(`SPanel Success! Server IP: ${dynamicIp}`);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (err: any) {
        spanelStatus = 'failed';
        spanelError = err.message;
        setBulkStepMessage(`SPanel Error: ${spanelError}`);
        await new Promise(resolve => setTimeout(resolve, 3000));
        throw err;
      }
    } else {
      spanelStatus = 'success';
      spanelError = '';
      setBulkStepMessage("Data-Only Import: Skipping SPanel API calls...");
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const resolvedDomain = (autoDomain && (!currentPayload.domain || currentPayload.domain === '.')) 
      ? autoDomain 
      : (currentPayload.domain && currentPayload.domain !== '.' ? currentPayload.domain : '');
    const resolvedWebsite = (autoDomain && (!currentPayload.domain || currentPayload.domain === '.')) 
      ? autoDomain 
      : (currentPayload.domain && currentPayload.domain !== '.' ? currentPayload.domain : currentPayload.yourWebsite || 'deploidx.com');

    const finalPayload = {
      ...currentPayload,
      domain: resolvedDomain,
      yourWebsite: resolvedWebsite,
      serverIp: dynamicIp
    };

    // Send welcome email or skip
    let emailStatus = 'failed';
    if (!forceExisting) {
      if (spanelStatus === 'success') {
        setBulkStepMessage(`SMTP: Dispatching Welcome Email to '${email}'...`);
        const emailRes = await fetch('/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(finalPayload),
        });
        const emailResult = await emailRes.json();
        emailStatus = emailResult.success ? 'sent' : 'failed';
        if (emailResult.success) {
          setBulkStepMessage("SMTP: Email dispatched successfully!");
        } else {
          setBulkStepMessage(`SMTP: Email dispatch failed: ${emailResult.error}`);
        }
        await new Promise(resolve => setTimeout(resolve, 1500));
      } else {
        emailStatus = 'skipped';
        setBulkStepMessage("SMTP: Skipped email dispatch due to SPanel failure.");
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    } else {
      emailStatus = 'skipped';
      setBulkStepMessage("Data-Only Import: Skipping SMTP welcome email...");
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const creator = overrideCreator || accountData.createdBy || accountData.CreatedBy || accountData.reseller || accountData.Reseller || user?.username || 'system';

    // Save to SQLite
    setBulkStepMessage("Database: Logging record configuration to archive...");
    const dbRes = await fetch('/api/db/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...finalPayload,
        spanelStatus,
        spanelError,
        emailStatus,
        mangoName: mangoName,
        createdBy: creator,
        batchId: batchId
      }),
    });
    const dbResult = await dbRes.json();
    setBulkStepMessage("Complete: Account setup finalized successfully!");
    await new Promise(resolve => setTimeout(resolve, 1500));
    return true;
  };

  const handleBulkProcess = async () => {
    setLoading(true);
    setProvisionStatus({ type: null, message: '' });
    setBulkStepMessage('');
    
    const batchId = `batch_${Date.now()}`;
    let successCount = 0;
    for (let i = 0; i < bulkData.length; i++) {
      setProcessingIndex(i);
      try {
        if (i > 0) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
        }
        await processAccount(bulkData[i], batchId);
        successCount++;
      } catch (err: any) {
        console.error(err);
        setProvisionStatus({ type: 'error', message: `Error at row ${i+1}: ${err.message}` });
        setLoading(false);
        setBulkStepMessage('');
        loadData();
        return;
      }
    }

    setProcessingIndex(null);
    setBulkData([]);
    setLoading(false);
    setBulkStepMessage('');
    setProvisionStatus({ type: 'success', message: `Bulk processing complete! ${successCount} accounts created.` });
    loadData();
  };

  const handleSingleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setProvisionStatus({ type: null, message: '' });
    try {
      await processAccount(formData);
      setProvisionStatus({ type: 'success', message: 'Account created and details logged successfully!' });
      setFormData(prev => ({
        ...prev,
        to: '',
        clientName: '',
        username: '',
        password: '',
        domain: '',
        phone: '',
      }));
      loadData();
    } catch (err: any) {
      setProvisionStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleImportFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const wb = read(data, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const json = utils.sheet_to_json(ws);
        
        if (json.length === 0) {
          setImportStatus({ type: 'error', message: 'The uploaded file is empty.' });
          return;
        }

        setImportBulkData(json.map(normalizeRow));
        setImportStatus({ type: 'success', message: `Imported ${json.length} accounts from Excel to queue.` });
      } catch (err: any) {
        console.error('Excel Parsing Error:', err);
        setImportStatus({ type: 'error', message: 'Failed to parse Excel file: ' + err.message });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleParseImportBulkText = () => {
    if (!importRawText.trim()) return;
    
    const lines = importRawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const parsedRecords: any[] = [];

    for (const line of lines) {
      let parts: string[] = [];
      const hasTabs = line.includes('\t');
      
      if (hasTabs) {
        parts = line.split('\t');
      } else if (line.includes(',')) {
        parts = line.split(',');
      } else if (line.includes(';')) {
        parts = line.split(';');
      } else {
        parts = line.split(/\s+/);
      }

      parts = parts.map(p => p.trim());
      if (parts.filter(p => p.length > 0).length < 2) continue;

      let email = '';
      let phone = '';
      let domain = '';
      let plan = '';
      let name = '';
      let username = '';
      let password = '';

      if (hasTabs && (parts.length === 7 || parts.length === 6)) {
        name = parts[0];
        email = parts[1];
        phone = parts[2];
        if (parts.length === 7) {
          domain = parts[4];
          username = parts[5];
          password = parts[6];
        } else {
          domain = parts[3];
          username = parts[4];
          password = parts[5];
        }
      } else {
        const remainingParts: string[] = [];
        for (const part of parts) {
          if (!part) continue;
          if (part.includes('@')) {
            email = part.replace(/[<>]/g, '');
          } else if (part.replace(/[^\d]/g, '').length >= 7 && !part.includes('.')) {
            phone = part;
          } else if (part.includes('.') && !part.startsWith('₹') && isNaN(Number(part))) {
            domain = part;
          } else if (
            part.toLowerCase().includes('year') || 
            part.toLowerCase().includes('plan') || 
            part.toLowerCase().includes('hosting') || 
            part.startsWith('₹') || 
            part.toLowerCase().includes('wordpress')
          ) {
            plan = part;
          } else {
            remainingParts.push(part);
          }
        }

        if (remainingParts.length > 0) {
          name = remainingParts[0];
          if (remainingParts.length > 1) {
            username = remainingParts[1];
          }
          if (remainingParts.length > 2) {
            password = remainingParts[2];
          }
        }
      }

      if (email) {
        parsedRecords.push({
          name: name || email.split('@')[0],
          email: email,
          domain: domain || '',
          phone: phone || '',
          'Mango Name': plan || '',
          username: username || '',
          password: password || '',
        });
      }
    }

    if (parsedRecords.length === 0) {
      setImportStatus({ type: 'error', message: 'No valid accounts could be parsed from the text.' });
      return;
    }

    setImportBulkData(prev => [...prev, ...parsedRecords]);
    setImportRawText('');
    setImportStatus({ type: 'success', message: `Successfully parsed and queued ${parsedRecords.length} accounts!` });
  };

  const handleBulkImportProcess = async () => {
    setImportLoading(true);
    setImportStatus({ type: null, message: '' });
    
    const batchId = `batch_${Date.now()}`;
    let successCount = 0;
    for (let i = 0; i < importBulkData.length; i++) {
      setImportProcessingIndex(i);
      try {
        if (i > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
        
        const row = importBulkData[i];
        const email = row.email || row.Email || row.to;
        const emailPrefix = email ? email.split('@')[0].replace(/[^a-zA-Z]/g, '') : '';
        const customUsername = emailPrefix ? emailPrefix.slice(0, 5).toLowerCase() : 'user';
        const randomPass = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';
        
        const rowData = {
          ...row,
          username: row.username || row.Username || customUsername,
          password: row.password || row.Password || randomPass,
          'Mango Name': row['Mango Name'] || row.mangoName || importAssignedPlanBulk,
        };

        await processAccount(
          rowData, 
          batchId, 
          true, // forceExisting = true
          user?.username || 'system'
        );
        successCount++;
      } catch (err: any) {
        console.error(err);
        setImportStatus({ type: 'error', message: `Error at row ${i+1}: ${err.message}` });
        setImportLoading(false);
        loadData();
        return;
      }
    }

    setImportProcessingIndex(null);
    setImportBulkData([]);
    setImportLoading(false);
    setImportStatus({ type: 'success', message: `Bulk import complete! ${successCount} existing accounts imported.` });
    setImportAssignedPlanBulk('1 Year Wordpress Hosting');
    loadData();
  };

  const handleSingleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportLoading(true);
    setImportStatus({ type: null, message: '' });
    try {
      if (!importForm.to || !importForm.clientName || !importForm.username || !importForm.password) {
        throw new Error('Email ID, Client Name, Username, and Password are required.');
      }
      await processAccount(
        importForm, 
        null, 
        true, // forceExisting = true
        user?.username || 'system'
      );
      setImportStatus({ type: 'success', message: 'Existing account imported and stored successfully!' });
      setImportForm(prev => ({
        ...prev,
        to: '',
        clientName: '',
        username: '',
        password: '',
        domain: '',
        phone: '',
        selectedPlan: '1 Year Wordpress Hosting',
      }));
      loadData();
    } catch (err: any) {
      setImportStatus({ type: 'error', message: err.message });
    } finally {
      setImportLoading(false);
    }
  };

  const handleChangeDomainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainTargetAccount || !newDomainName.trim()) return;

    setChangeDomainLoading(true);
    setChangeDomainStatus({ type: null, message: '' });

    try {
      const res = await fetch('/api/change-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: domainTargetAccount.id,
          username: domainTargetAccount.username,
          domain: newDomainName.trim().toLowerCase(),
        }),
      });

      const data = await res.json();

      if (data.success) {
        setChangeDomainStatus({ type: 'success', message: 'Domain changed successfully!' });
        
        // Update local logs state
        const updatedDomain = newDomainName.trim().toLowerCase();
        setLatestLogs(prev => prev.map(log => 
          log.id === domainTargetAccount.id ? { ...log, domain: updatedDomain, yourWebsite: updatedDomain } : log
        ));
        setAllLogs(prev => prev.map(log => 
          log.id === domainTargetAccount.id ? { ...log, domain: updatedDomain, yourWebsite: updatedDomain } : log
        ));

        setTimeout(() => {
          setDomainModalOpen(false);
          setDomainTargetAccount(null);
          setNewDomainName('');
          setChangeDomainStatus({ type: null, message: '' });
        }, 1500);
      } else {
        setChangeDomainStatus({ type: 'error', message: data.error || 'Failed to change domain' });
      }
    } catch (error: any) {
      setChangeDomainStatus({ type: 'error', message: error.message || 'An error occurred' });
    } finally {
      setChangeDomainLoading(false);
    }
  };

  const changeTab = (tab: 'provision' | 'created') => {
    setAdminTab(tab);
  };

  const getBatchTimeLabel = (batchId: string) => {
    if (!batchId) return '';
    if (batchId === 'single') return 'Single';
    const tsStr = batchId.replace('batch_', '');
    const ts = parseInt(tsStr, 10);
    if (isNaN(ts)) return batchId;
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getBatchTimeFullLabel = (batchId: string) => {
    if (!batchId) return '';
    if (batchId === 'single') return 'Single/Manual';
    const tsStr = batchId.replace('batch_', '');
    const ts = parseInt(tsStr, 10);
    if (isNaN(ts)) return batchId;
    return new Date(ts).toLocaleString();
  };

  // Filter logs for displaying in tables
  const createdAccounts = latestLogs.filter((l: any) => l.spanelStatus === 'success');
  const failedAccounts = latestLogs.filter((l: any) => l.spanelStatus === 'failed');

  const applySearchFilter = (list: any[]) => {
    if (!searchQuery.trim()) return list;
    const s = searchQuery.toLowerCase();
    return list.filter((item: any) => 
      (item.clientName || '').toLowerCase().includes(s) ||
      (item.to || '').toLowerCase().includes(s) ||
      (item.domain || '').toLowerCase().includes(s) ||
      (item.username || '').toLowerCase().includes(s) ||
      (item.password || '').toLowerCase().includes(s) ||
      (item.mangoName || '').toLowerCase().includes(s) ||
      (item.serverIp || '').toLowerCase().includes(s) ||
      (item.createdBy || '').toLowerCase().includes(s) ||
      (item.batchId || '').toLowerCase().includes(s)
    );
  };

  const batches = (() => {
    const batchMap: Record<string, {
      id: string;
      timestamp: number;
      createdBy: string;
      successCount: number;
      failedCount: number;
      items: any[];
    }> = {};

    allLogs.forEach((log: any) => {
      const bId = log.batchId || 'single';
      if (!batchMap[bId]) {
        let ts = log.createdAt ? new Date(log.createdAt).getTime() : Date.now();
        if (bId.startsWith('batch_')) {
          const extractedTs = parseInt(bId.replace('batch_', ''), 10);
          if (!isNaN(extractedTs)) {
            ts = extractedTs;
          }
        }
        batchMap[bId] = {
          id: bId,
          timestamp: ts,
          createdBy: log.createdBy || 'system',
          successCount: 0,
          failedCount: 0,
          items: []
        };
      }
      batchMap[bId].items.push(log);
      if (log.spanelStatus === 'success') {
        batchMap[bId].successCount++;
      } else {
        batchMap[bId].failedCount++;
      }
    });

    const s = searchQuery.toLowerCase().trim();
    let result = Object.values(batchMap);
    if (s) {
      result = result.filter(b => 
        b.id.toLowerCase().includes(s) ||
        b.createdBy.toLowerCase().includes(s) ||
        new Date(b.timestamp).toLocaleString().toLowerCase().includes(s)
      );
    }

    return result.sort((a, b) => b.timestamp - a.timestamp);
  })();

  const parseLogDate = (createdAtStr: string | undefined | null): { dateStr: string; monthStr: string; dateObj: Date | null } => {
    if (!createdAtStr) return { dateStr: '', monthStr: '', dateObj: null };

    let dateObj: Date | null = new Date(createdAtStr);

    if (isNaN(dateObj.getTime())) {
      const match = String(createdAtStr).trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
      if (match) {
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1;
        const year = parseInt(match[3], 10);
        dateObj = new Date(year, month, day);
      }
    }

    if (!dateObj || isNaN(dateObj.getTime())) {
      const cleanStr = String(createdAtStr).split('T')[0].split(' ')[0];
      return { dateStr: cleanStr, monthStr: cleanStr.substring(0, 7), dateObj: null };
    }

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');

    const dateStr = `${year}-${month}-${day}`;
    const monthStr = `${year}-${month}`;

    return { dateStr, monthStr, dateObj };
  };

  const uniqueCreatedMonths = (() => {
    const months = new Set<string>();
    createdAccounts.forEach((item: any) => {
      const { monthStr } = parseLogDate(item.createdAt);
      if (monthStr && monthStr.length === 7) {
        months.add(monthStr); // "YYYY-MM"
      }
    });
    return Array.from(months).sort().reverse();
  })();

  const uniqueCreatedDates = (() => {
    const dates = new Set<string>();
    createdAccounts.forEach((item: any) => {
      const { dateStr } = parseLogDate(item.createdAt);
      if (dateStr && dateStr.length === 10) {
        dates.add(dateStr); // "YYYY-MM-DD"
      }
    });
    return Array.from(dates).sort().reverse();
  })();

  const uniqueCreatedTemplates = (() => {
    const templates = new Set<string>();
    createdAccounts.forEach((item: any) => {
      if (item.mangoName) {
        templates.add(item.mangoName);
      }
    });
    return Array.from(templates).sort();
  })();

  const uniqueCreatedBatches = (() => {
    const batchesSet = new Set<string>();
    createdAccounts.forEach((item: any) => {
      batchesSet.add(item.batchId || 'single');
    });
    return Array.from(batchesSet).sort().reverse();
  })();

  const filteredCreated = (() => {
    let list = createdAccounts;

    // 1. Search Query
    if (searchQuery.trim()) {
      const s = searchQuery.toLowerCase();
      list = list.filter((item: any) => 
        (item.clientName || '').toLowerCase().includes(s) ||
        (item.to || '').toLowerCase().includes(s) ||
        (item.domain || '').toLowerCase().includes(s) ||
        (item.username || '').toLowerCase().includes(s) ||
        (item.password || '').toLowerCase().includes(s) ||
        (item.mangoName || '').toLowerCase().includes(s) ||
        (item.serverIp || '').toLowerCase().includes(s) ||
        (item.createdBy || '').toLowerCase().includes(s) ||
        (item.batchId || '').toLowerCase().includes(s)
      );
    }

    // 2. Date Filter ("YYYY-MM-DD")
    if (filterDate) {
      list = list.filter((item: any) => {
        const { dateStr } = parseLogDate(item.createdAt);
        return dateStr === filterDate;
      });
    }

    // 3. Month Filter ("YYYY-MM")
    if (filterMonth) {
      list = list.filter((item: any) => {
        const { monthStr } = parseLogDate(item.createdAt);
        return monthStr === filterMonth;
      });
    }

    // 4. Template/Plan Filter
    if (filterTemplate) {
      list = list.filter((item: any) => item.mangoName === filterTemplate);
    }

    // 5. Batch Filter
    if (filterBatch) {
      list = list.filter((item: any) => (item.batchId || 'single') === filterBatch);
    }

    // 6. WordPress Installed Filter
    if (filterWp === 'installed') {
      list = list.filter((item: any) => item.wpInstalled === 1);
    } else if (filterWp === 'not_installed') {
      list = list.filter((item: any) => item.wpInstalled !== 1);
    }

    return list;
  })();

  const filteredFailed = applySearchFilter(failedAccounts);
  const filteredAudit = applySearchFilter(allLogs);

  // Styling inputs & panels
  const inputStyle = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.7rem 1rem',
    color: '#fff',
    outline: 'none',
    transition: 'all 0.3s ease',
    width: '100%',
    fontSize: '0.9rem',
  };

  const selectStyle = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.7rem 1rem',
    color: '#fff',
    outline: 'none',
    transition: 'all 0.3s ease',
    width: '100%',
    fontSize: '0.9rem',
    cursor: 'pointer',
  };

  const labelStyle = {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: '#666',
    marginBottom: '0.3rem',
    display: 'block',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  };

  const thStyle = {
    padding: '1.25rem',
    textAlign: 'left' as const,
    fontSize: '0.7rem',
    fontWeight: '900',
    color: '#444',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
  };

  const tdStyle = {
    padding: '1.5rem 1.25rem',
    fontSize: '0.9rem',
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#000', color: '#666', fontFamily: 'system-ui, sans-serif' }}>
        Verifying Identity...
      </div>
    );
  }

  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '4rem 2rem',
      minHeight: '100vh',
      background: 'radial-gradient(circle at center, #0e0e11 0%, #000000 100%)',
      color: '#fff',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: '1200px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            margin: 0,
            background: 'linear-gradient(135deg, #fff 0%, #888 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.03em'
          }}>
            DeploidX Reseller Console
          </h1>
          <p style={{ color: '#555', fontSize: '0.95rem', margin: '0.2rem 0 0 0', fontWeight: '500' }}>
            Excel-Powered Hosting Provisioning System
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: '800' }}>{user.displayName}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: '900', textTransform: 'uppercase' }}>Authorized Reseller</div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.8rem 1.25rem',
              background: 'rgba(255, 77, 77, 0.08)',
              border: '1px solid rgba(255, 77, 77, 0.2)',
              borderRadius: '12px',
              color: '#ff4d4d',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '0.8rem',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 77, 77, 0.15)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 77, 77, 0.08)'}
          >
            Terminate Session
          </button>
        </div>
      </div>

      {/* KPI Dashboard Grid */}
      <div style={{ width: '100%', maxWidth: '1200px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="admin-card blue-glow">
          <div style={kpiLabelStyle}>Successful Nodes</div>
          <div style={kpiValueStyle}>{stats.successful}</div>
          <div style={kpiSubStyle}>Online Accounts</div>
        </div>
        <div className="admin-card red-glow">
          <div style={kpiLabelStyle}>Failed Attempts</div>
          <div style={kpiValueStyle}>{stats.failed}</div>
          <div style={kpiSubStyle}>Action Required</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <button onClick={() => changeTab('provision')} style={adminTab === 'provision' ? activeTabStyle : inactiveTabStyle}>Provision Accounts</button>
        <button onClick={() => changeTab('created')} style={adminTab === 'created' ? activeTabStyle : inactiveTabStyle}>Created Accounts ({createdAccounts.length})</button>

        <a href="/records" style={{ ...inactiveTabStyle, textDecoration: 'none', marginLeft: 'auto' }}>Open Full Archive →</a>
      </div>

      {/* Global search bar for list tabs */}
      {adminTab === 'created' && (
        <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="text"
            placeholder="Search accounts by name, username, email, password, domain, IP, or creator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '0.85rem 1.25rem',
              color: '#fff',
              outline: 'none',
              width: '100%',
              fontSize: '0.9rem',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              transition: 'all 0.3s ease',
            }}
          />

          {/* Dropdown Filters Panel */}
          <div style={{ 
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '16px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {/* Row 1: Date + Month + Template Dropdowns */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              {/* Date Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '160px' }}>
                <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Specific Date</label>
                <select
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    height: '38px',
                  }}
                >
                  <option value="" style={{ background: '#111' }}>All Dates</option>
                  {uniqueCreatedDates.map((d) => (
                    <option key={d} value={d} style={{ background: '#111' }}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Month Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '160px' }}>
                <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Specific Month</label>
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    height: '38px',
                  }}
                >
                  <option value="" style={{ background: '#111' }}>All Months</option>
                  {uniqueCreatedMonths.map((m) => {
                    const [year, month] = m.split('-');
                    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
                    const monthName = dateObj.toLocaleString('default', { month: 'long' });
                    return (
                      <option key={m} value={m} style={{ background: '#111' }}>
                        {monthName} {year}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Template / Plan Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1.2', minWidth: '200px' }}>
                <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Template / Hosting Plan</label>
                <select
                  value={filterTemplate}
                  onChange={(e) => setFilterTemplate(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    height: '38px',
                  }}
                >
                  <option value="" style={{ background: '#111' }}>All Templates</option>
                  {uniqueCreatedTemplates.map((t) => (
                    <option key={t} value={t} style={{ background: '#111' }}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Batch Selector + WordPress Status Selector + Clear Filter */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              {/* Batch Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '180px' }}>
                <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Batch Run</label>
                <select
                  value={filterBatch}
                  onChange={(e) => setFilterBatch(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    height: '38px',
                  }}
                >
                  <option value="" style={{ background: '#111' }}>All Batches</option>
                  {uniqueCreatedBatches.map((b) => (
                    <option key={b} value={b} style={{ background: '#111' }}>
                      {b === 'single' ? 'Single Deployments' : `Batch: ${new Date(parseInt(b.replace('batch_', ''), 10) || Date.now()).toLocaleDateString()}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* WordPress Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '180px' }}>
                <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>WordPress Status</label>
                <select
                  value={filterWp}
                  onChange={(e) => setFilterWp(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    outline: 'none',
                    height: '38px',
                  }}
                >
                  <option value="" style={{ background: '#111' }}>All Statuses</option>
                  <option value="installed" style={{ background: '#111' }}>WordPress Installed</option>
                  <option value="not_installed" style={{ background: '#111' }}>WordPress Not Installed</option>
                </select>
              </div>

              {/* Clear Filters Button */}
              <button
                onClick={() => {
                  setFilterDate('');
                  setFilterMonth('');
                  setFilterTemplate('');
                  setFilterBatch('');
                  setFilterWp('');
                  setSearchQuery('');
                }}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  padding: '0 1.25rem',
                  borderRadius: '10px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  height: '38px',
                  marginTop: 'auto',
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents */}
      <div style={{ width: '100%', maxWidth: '1200px' }}>

        {/* TAB: Provision Accounts */}
        {adminTab === 'provision' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }} className="animate-fade-in">
            {/* Left Box: Bulk Excel Engine */}
            <div className="table-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Bulk Excel Provisioning Engine</h2>
              
              {/* Quick Input Parser */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={labelStyle}>Quick Input Parser (Optional)</label>
                <textarea
                  placeholder="Paste customer details here (single account or a bulk list)"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  style={{
                    ...inputStyle,
                    height: '80px',
                    resize: 'none',
                    fontFamily: 'inherit',
                  }}
                />
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="button"
                    onClick={handleParseQuickInputSingle}
                    disabled={!quickInput.trim()}
                    style={{
                      flex: 1,
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: !quickInput.trim() ? 'not-allowed' : 'pointer',
                    }}
                  >
                    👤 Parse for Single Form
                  </button>
                  <button
                    type="button"
                    onClick={handleParseQuickInputBulk}
                    disabled={!quickInput.trim()}
                    style={{
                      flex: 1,
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(0,112,243,0.1)',
                      border: '1px solid rgba(0,112,243,0.3)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: !quickInput.trim() ? 'not-allowed' : 'pointer',
                    }}
                  >
                    ⚡ Parse & Queue as Bulk
                  </button>
                </div>
              </div>

              {/* Excel Upload Area */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={labelStyle}>Select Accounts Excel Sheet</label>
                <div style={{
                  border: '2px dashed rgba(255,255,255,0.1)',
                  borderRadius: '16px',
                  padding: '1.5rem 2rem',
                  textAlign: 'center',
                  background: 'rgba(255,255,255,0.01)',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  marginBottom: '1.5rem'
                }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'rgba(0,112,243,0.3)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  <input
                    type="file"
                    accept=".xlsx, .xls"
                    onChange={handleFileUpload}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>📊</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Drop spreadsheet here or click to browse</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={labelStyle}>Or Paste Bulk Accounts (TSV/CSV/Text)</label>
                  <textarea
                    placeholder="Format: Name, Email, Domain, Plan, Phone&#10;John Doe, john@example.com, john.com, 1 Year Plan, 9876543210&#10;Jane Smith, jane@example.com, jane.com, 4 Year Plan"
                    value={rawBulkText}
                    onChange={(e) => setRawBulkText(e.target.value)}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      outline: 'none',
                      fontSize: '0.8rem',
                      minHeight: '85px',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleParseBulkText}
                    disabled={loading || !rawBulkText.trim()}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'rgba(0,112,243,0.1)',
                      border: '1px solid rgba(0,112,243,0.3)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      cursor: (loading || !rawBulkText.trim()) ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center'
                    }}
                  >
                    ⚡ Parse & Queue Accounts
                  </button>
                </div>
              </div>

              {/* Bulk Processing Progress / Status */}
              {bulkData.length > 0 && (
                <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(0,112,243,0.03)', border: '1px solid rgba(0,112,243,0.1)', borderRadius: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800' }}>Imported Queue ({bulkData.length} records)</span>
                    <button
                      onClick={handleBulkProcess}
                      disabled={loading}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: '800',
                        cursor: loading ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {loading ? 'Processing...' : 'Start Bulk Provisioning'}
                    </button>
                  </div>
                  {loading && processingIndex !== null && (
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#888', marginBottom: '0.5rem' }}>
                        Processing record {processingIndex + 1} of {bulkData.length}: <strong>{bulkData[processingIndex].name || bulkData[processingIndex].clientName || bulkData[processingIndex].email || bulkData[processingIndex].to}</strong>
                      </div>
                      {bulkStepMessage && (
                        <div style={{ fontSize: '0.75rem', color: '#00d2ff', marginBottom: '0.5rem', fontFamily: 'monospace' }}>
                          ❯ {bulkStepMessage}
                        </div>
                      )}
                      <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                        <div style={{ height: '100%', background: 'var(--primary)', width: `${((processingIndex) / bulkData.length) * 100}%`, transition: 'width 0.3s ease' }} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {provisionStatus.message && (
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  textAlign: 'center',
                  background: provisionStatus.type === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                  color: provisionStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
                  border: `1px solid ${provisionStatus.type === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`,
                }}>
                  {provisionStatus.message}
                </div>
              )}
            </div>

            {/* Right Box: Single Account Creation */}
            <div className="table-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Provision Single Hosting Node</h2>
              <form onSubmit={handleSingleProcess} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Client Name</label>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Email Address</label>
                    <input
                      type="email"
                      required
                      value={formData.to}
                      onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Hosting Plan</label>
                    <select
                      value={formData.selectedPlan}
                      onChange={(e) => setFormData({ ...formData, selectedPlan: e.target.value })}
                      style={selectStyle}
                    >
                      <option value="1 Year Wordpress Hosting">1-Year Hosting Plan (₹650)</option>
                      <option value="4 Years Wordpress Hosting">4-Year Hosting Plan (₹2,500)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>SPanel Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <input
                      type="text"
                      placeholder="Optional phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Domain Name</label>
                    <input
                      type="text"
                      placeholder="Enter main domain or leave blank"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !formData.to}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '1rem',
                    fontSize: '0.95rem',
                    fontWeight: '800',
                    cursor: (loading || !formData.to) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    opacity: (loading || !formData.to) ? 0.5 : 1,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {loading && processingIndex === null ? 'Processing...' : 'Provision Account'}
                </button>
              </form>
            </div>
          </div>
        )}



        {/* TAB: Created Accounts */}
        {adminTab === 'created' && (
          <div className="table-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Successful Account Deployments</h2>
              <span style={{ fontSize: '0.8rem', color: '#888', background: 'rgba(255,255,255,0.03)', padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                Active Deployments: <strong style={{ color: '#fff' }}>{filteredCreated.length}</strong>
              </span>
            </div>

            {copiedText && (
              <div style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                background: '#00e676',
                color: '#000',
                padding: '0.75rem 1.25rem',
                borderRadius: '8px',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                boxShadow: '0 8px 24px rgba(0,230,118,0.3)',
                zIndex: 9999,
              }}>
                Copied {copiedText} to clipboard!
              </div>
            )}

            {filteredCreated.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#555', fontWeight: '600', background: 'rgba(255,255,255,0.01)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.05)' }}>
                {searchQuery ? 'No accounts matched your search terms.' : 'No created accounts registered.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {filteredCreated.map((item: any, idx: number) => (
                  <div key={idx} style={{
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    transition: 'all 0.2s ease',
                  }}
                  className="deployed-card"
                  >
                    {/* Top Row: Domain / Identity & Status */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.1rem' }}>🌐</span>
                        <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '1.05rem', fontFamily: 'monospace' }}>
                          {item.domain || '[No Domain]'}
                        </span>
                        <button
                          onClick={() => handleCopy(item.domain || '', 'Domain')}
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: '#aaa',
                            cursor: 'pointer',
                            fontSize: '0.7rem',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            transition: 'all 0.2s',
                            marginLeft: '8px'
                          }}
                          onMouseOver={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                          onMouseOut={(e) => { e.currentTarget.style.color = '#aaa'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                          title="Copy Domain"
                        >
                          📋 Copy
                        </button>
                        <button
                          onClick={() => {
                            setDomainTargetAccount(item);
                            setNewDomainName(item.domain || '');
                            setDomainModalOpen(true);
                          }}
                          style={{
                            background: 'rgba(0,112,243,0.1)',
                            border: '1px solid rgba(0,112,243,0.2)',
                            color: 'var(--primary)',
                            cursor: 'pointer',
                            fontSize: '0.7rem',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            transition: 'all 0.2s',
                            marginLeft: '8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(0,112,243,0.2)'; }}
                          onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(0,112,243,0.1)'; }}
                          title="Change Domain"
                        >
                          🌐 Change Domain
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800', background: 'rgba(0, 230, 118, 0.08)', color: '#00e676', padding: '3px 8px', borderRadius: '6px', border: '1px solid rgba(0, 230, 118, 0.15)' }}>
                          ONLINE / DEPLOYED
                        </span>
                      </div>
                    </div>

                    {/* Main Grid Content */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                      
                      {/* Client Details Section */}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#444', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Client Details</div>
                        <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#fff' }}>{item.clientName || 'N/A'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '2px', wordBreak: 'break-all' }}>{item.to}</div>
                      </div>

                      {/* Credentials Section */}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#444', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Access Details</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                            <span style={{ color: '#aaa', minWidth: '70px' }}>Username:</span>
                            <code style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: '#00e676', fontSize: '0.75rem', fontFamily: 'monospace' }}>{item.username}</code>
                            <button
                              onClick={() => handleCopy(item.username || '', 'Username')}
                              style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: '0.7rem' }}
                              onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                              onMouseOut={(e) => e.currentTarget.style.color = '#555'}
                              title="Copy Username"
                            >
                              📋
                            </button>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                            <span style={{ color: '#aaa', minWidth: '70px' }}>Password:</span>
                            <code style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: '#ffb300', fontSize: '0.75rem', fontFamily: 'monospace' }}>{item.password}</code>
                            <button
                              onClick={() => handleCopy(item.password || '', 'Password')}
                              style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: '0.7rem' }}
                              onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                              onMouseOut={(e) => e.currentTarget.style.color = '#555'}
                              title="Copy Password"
                            >
                              📋
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Server details */}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#444', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Infrastructure</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ color: '#aaa' }}>Server IP:</span>
                            <code style={{ color: '#fff', fontFamily: 'monospace' }}>{item.serverIp || 'N/A'}</code>
                            {item.serverIp && (
                              <button
                                onClick={() => handleCopy(item.serverIp || '', 'Server IP')}
                                style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: '0.7rem' }}
                                onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                                onMouseOut={(e) => e.currentTarget.style.color = '#555'}
                                title="Copy Server IP"
                              >
                                📋
                              </button>
                            )}
                          </div>
                          <div>
                            <span style={{ color: '#aaa' }}>Created By:</span>
                            <span style={{ fontWeight: '700', color: 'var(--primary)', marginLeft: '4px' }}>{item.createdBy || 'system'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Plan details */}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#444', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Plan & Date</div>
                        <div style={{ fontSize: '0.8rem', color: '#aaa', fontWeight: 'bold' }}>{item.mangoName || 'CUSTOM'}</div>
                        <div style={{ fontSize: '0.7rem', color: '#555', marginTop: '4px', fontWeight: 'bold' }}>
                          📅 {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                        </div>
                      </div>

                      {/* WordPress Installation Checkbox */}
                      <div>
                        <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#444', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>WordPress</div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: '#fff', userSelect: 'none', marginTop: '4px' }}>
                          <input
                            type="checkbox"
                            checked={item.wpInstalled === 1}
                            onChange={(e) => handleWpInstalledToggle(item.id, e.target.checked)}
                            style={{
                              width: '16px',
                              height: '16px',
                              accentColor: '#0070f3',
                              cursor: 'pointer',
                            }}
                          />
                          <span style={{ fontSize: '0.8rem', color: item.wpInstalled === 1 ? '#00e676' : '#888', fontWeight: 'bold' }}>
                            {item.wpInstalled === 1 ? 'Installed' : 'Not Installed'}
                          </span>
                        </label>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}



      </div>

      {domainModalOpen && domainTargetAccount && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(15px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
        }}>
          <div style={{
            background: '#121214',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '24px',
            width: '90%',
            maxWidth: '500px',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
            overflow: 'hidden',
            animation: 'fadeIn 0.2s ease'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.5rem 2rem',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
                  <span>🌐</span> Change Domain Name
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#888' }}>
                  Change domain for user: <strong style={{ color: '#00e676' }}>{domainTargetAccount.username}</strong>
                </p>
              </div>
              <button 
                onClick={() => {
                  setDomainModalOpen(false);
                  setDomainTargetAccount(null);
                  setNewDomainName('');
                  setChangeDomainStatus({ type: null, message: '' });
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#888',
                  fontSize: '1.25rem',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleChangeDomainSubmit} style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: '#888', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Current Domain</label>
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  color: '#aaa',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem'
                }}>
                  {domainTargetAccount.domain || '[No Domain]'}
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label htmlFor="newDomainInputReseller" style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: '#888', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>New Domain Name</label>
                <input
                  id="newDomainInputReseller"
                  type="text"
                  required
                  placeholder="e.g. newdomain.com"
                  value={newDomainName}
                  onChange={(e) => setNewDomainName(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: '0.95rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                  }}
                />
              </div>

              {changeDomainStatus.type && (
                <div style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  marginBottom: '1.5rem',
                  fontWeight: '600',
                  background: changeDomainStatus.type === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                  color: changeDomainStatus.type === 'success' ? '#00e676' : '#ff4d4d',
                  border: `1px solid ${changeDomainStatus.type === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`
                }}>
                  {changeDomainStatus.message}
                </div>
              )}

              {/* Modal Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setDomainModalOpen(false);
                    setDomainTargetAccount(null);
                    setNewDomainName('');
                    setChangeDomainStatus({ type: null, message: '' });
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#aaa',
                    fontWeight: '700',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changeDomainLoading}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: changeDomainLoading ? 'rgba(255,255,255,0.02)' : 'linear-gradient(135deg, #0070f3 0%, #00e676 100%)',
                    border: 'none',
                    borderRadius: '12px',
                    color: changeDomainLoading ? '#555' : '#fff',
                    fontWeight: '800',
                    cursor: changeDomainLoading ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    boxShadow: changeDomainLoading ? 'none' : '0 4px 12px rgba(0,112,243,0.3)'
                  }}
                >
                  {changeDomainLoading ? 'Updating...' : 'Change Domain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-card {
          background: rgba(15, 15, 18, 0.5);
          backdrop-filter: blur(25px);
          border: 1px solid rgba(255,255,255,0.03);
          padding: 1.75rem;
          border-radius: 20px;
          box-shadow: 0 15px 30px rgba(0,0,0,0.5);
          transition: all 0.3s ease;
        }
        .admin-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255,255,255,0.08);
        }
        .blue-glow:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.5), 0 0 30px rgba(0, 112, 243, 0.1); }
        .red-glow:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.5), 0 0 30px rgba(255, 77, 77, 0.1); }
        .cyan-glow:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.5), 0 0 30px rgba(0, 210, 255, 0.1); }
        .purple-glow:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.5), 0 0 30px rgba(138, 43, 226, 0.1); }
        .gold-glow:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.5), 0 0 30px rgba(255, 179, 0, 0.15); }
        .table-card {
          background: rgba(15, 15, 18, 0.4);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 24px;
          padding: 2.5rem;
          box-shadow: 0 25px 60px rgba(0,0,0,0.6);
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }
      `}</style>
    </main>
  );
}

// Stats Styles
const kpiLabelStyle = {
  fontSize: '0.75rem',
  fontWeight: '800',
  textTransform: 'uppercase' as const,
  color: '#52525b',
  letterSpacing: '0.05em',
  marginBottom: '0.5rem',
};

const kpiValueStyle = {
  fontSize: '2rem',
  fontWeight: '900',
  letterSpacing: '-0.02em',
  lineHeight: '1',
  margin: '0.2rem 0',
};

const kpiSubStyle = {
  fontSize: '0.7rem',
  fontWeight: '700',
  color: '#3f3f46',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  marginTop: '0.5rem',
};

const activeTabStyle = {
  background: 'rgba(0,112,243,0.1)',
  border: '1px solid rgba(0,112,243,0.3)',
  color: '#fff',
  padding: '0.75rem 1.5rem',
  borderRadius: '12px',
  fontWeight: '800',
  fontSize: '0.85rem',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const inactiveTabStyle = {
  background: 'none',
  border: '1px solid transparent',
  color: '#555',
  padding: '0.75rem 1.5rem',
  borderRadius: '12px',
  fontWeight: '800',
  fontSize: '0.85rem',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};
