'use client';

import { useState, useEffect } from 'react';
import { read, utils } from 'xlsx';
import DashboardGuard from '@/components/DashboardGuard';

export default function SuperAdmin() {
  return (
    <DashboardGuard allowedRole="super_admin">
      <SuperAdminContent />
    </DashboardGuard>
  );
}

function SuperAdminContent() {
  const [user, setUser] = useState<any>(null);
  const [adminTab, setAdminTab] = useState<'provision' | 'batches' | 'created' | 'kpi' | 'resellers' | 'audit' | 'import'>('provision');
  const [latestLogs, setLatestLogs] = useState<any[]>([]);
  const [allLogs, setAllLogs] = useState<any[]>([]);
  
  // Change Domain states
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [domainTargetAccount, setDomainTargetAccount] = useState<any>(null);
  const [newDomainName, setNewDomainName] = useState('');
  const [changeDomainLoading, setChangeDomainLoading] = useState(false);
  const [changeDomainStatus, setChangeDomainStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [resellers, setResellers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Created Accounts specific filters
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterTemplate, setFilterTemplate] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [timeRotator, setTimeRotator] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month'>('all');
  const [filterWp, setFilterWp] = useState('');

  // Dedicated Import Existing tab states
  const [importLoading, setImportLoading] = useState(false);
  const [importBulkData, setImportBulkData] = useState<any[]>([]);
  const [importRawText, setImportRawText] = useState('');
  const [importProcessingIndex, setImportProcessingIndex] = useState<number | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [importAssignedResellerBulk, setImportAssignedResellerBulk] = useState('superadmin');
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
    assignedReseller: 'superadmin',
  });
  const [stats, setStats] = useState({
    successful: 0,
    failed: 0,
    rev1Year: 0,
    rev4Year: 0,
    totalRev: 0,
  });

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

  // Create Reseller Form states
  const [newReseller, setNewReseller] = useState({
    username: '',
    password: '',
    displayName: '',
    role: 'reseller' as const,
  });
  const [newResellerStatus, setNewResellerStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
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

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkEmailStatusList, setBulkEmailStatusList] = useState<any[]>([]);
  const [isSendingBulkEmails, setIsSendingBulkEmails] = useState(false);
  const [currentSendingIndex, setCurrentSendingIndex] = useState(-1);

  const handleSelectToggle = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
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

  const handleBulkSendEmails = async () => {
    if (selectedIds.length === 0) return;
    
    const selectedRecords = allLogs.filter((log: any) => selectedIds.includes(log.id));
    if (selectedRecords.length === 0) return;
    
    // Initialize the status list
    const initialStatusList = selectedRecords.map((rec: any) => ({
      id: rec.id,
      to: rec.to,
      clientName: rec.clientName || 'Client',
      username: rec.username,
      password: rec.password,
      panelUrl: rec.panelUrl || 'https://cloud-02951c.managed-vps.net/spanel/',
      serverIp: rec.serverIp || '213.163.199.230',
      yourWebsite: rec.yourWebsite || 'deploidx.com',
      domain: rec.domain,
      status: 'pending',
      error: ''
    }));
    
    setBulkEmailStatusList(initialStatusList);
    setIsSendingBulkEmails(true);
    setCurrentSendingIndex(0);
    
    for (let i = 0; i < initialStatusList.length; i++) {
      setCurrentSendingIndex(i);
      
      // Update status to 'sending'
      setBulkEmailStatusList(prev => prev.map((item, idx) => 
        idx === i ? { ...item, status: 'sending' } : item
      ));
      
      const record = initialStatusList[i];
      
      try {
        // Send email
        const emailRes = await fetch('/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: record.to,
            clientName: record.clientName,
            panelUrl: record.panelUrl,
            username: record.username,
            password: record.password,
            serverIp: record.serverIp,
            yourWebsite: record.yourWebsite
          }),
        });
        
        const emailResult = await emailRes.json();
        
        let finalStatus = 'failed';
        let finalError = emailResult.error || 'SMTP dispatch failed';
        
        if (emailResult.success) {
          finalStatus = 'sent';
          finalError = '';
        }
        
        // Update database log emailStatus
        try {
          await fetch('/api/db/update-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: record.id,
              emailStatus: finalStatus
            })
          });
        } catch (dbErr: any) {
          console.error('Failed to update DB email status:', dbErr);
        }
        
        // Update status in list
        setBulkEmailStatusList(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: finalStatus, error: finalError } : item
        ));
        
      } catch (err: any) {
        setBulkEmailStatusList(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: 'failed', error: err.message } : item
        ));
      }
      
      // Delay 3 seconds between emails to run slowly one by one
      if (i < initialStatusList.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
    
    // Refresh admin data after finishing
    await loadAdminData();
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

  const changeTab = (tab: 'provision' | 'batches' | 'created' | 'kpi' | 'resellers' | 'audit' | 'import') => {
    setAdminTab(tab);
    setSelectedIds([]);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const confirmMessage = `Are you sure you want to permanently delete the ${selectedIds.length} selected record(s)? This will only remove them from the database archive and cannot be undone.`;
    if (!window.confirm(confirmMessage)) return;

    setLoading(true);
    setProvisionStatus({ type: null, message: '' });
    try {
      const res = await fetch('/api/db/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: selectedIds,
          username: user.username,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setProvisionStatus({
          type: 'success',
          message: `Successfully deleted ${selectedIds.length} records.`,
        });
        setSelectedIds([]);
        await loadAdminData();
      } else {
        setProvisionStatus({
          type: 'error',
          message: data.error || 'Failed to delete records.',
        });
      }
    } catch (err: any) {
      setProvisionStatus({
        type: 'error',
        message: 'Network error occurred while trying to delete records.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBatch = async (batchId: string, logIds: string[]) => {
    if (logIds.length === 0) return;
    const isSingle = batchId === 'single';
    const batchLabel = isSingle ? 'all individual records' : `all records in Batch: ${getBatchDateLabel(batchId)}`;
    const confirmMessage = `Are you sure you want to permanently delete ${batchLabel}? This action will delete ${logIds.length} logs from the database and cannot be undone.`;
    if (!window.confirm(confirmMessage)) return;

    setLoading(true);
    setProvisionStatus({ type: null, message: '' });
    try {
      const res = await fetch('/api/db/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: logIds,
          username: user.username,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setProvisionStatus({
          type: 'success',
          message: `Successfully deleted batch of ${logIds.length} logs.`,
        });
        await loadAdminData();
      } else {
        setProvisionStatus({
          type: 'error',
          message: data.error || 'Failed to delete batch records.',
        });
      }
    } catch (err: any) {
      setProvisionStatus({
        type: 'error',
        message: 'Network error occurred while trying to delete batch records.',
      });
    } finally {
      setLoading(false);
    }
  };

  const checkboxStyle = {
    width: '16px',
    height: '16px',
    accentColor: '#0070f3',
    cursor: 'pointer',
  };

  const getBatchTimeLabel = (batchId: string) => {
    if (!batchId) return '';
    if (batchId === 'single') return 'Single';
    const tsStr = batchId.replace('batch_', '');
    const ts = parseInt(tsStr, 10);
    if (isNaN(ts)) return batchId;
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getBatchDateLabel = (batchId: string) => {
    if (!batchId) return '';
    if (batchId === 'single') return 'Single Provision';
    const tsStr = batchId.replace('batch_', '');
    const ts = parseInt(tsStr, 10);
    if (isNaN(ts)) return batchId;
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };



  // Load Admin Data
  useEffect(() => {
    const storedUser = localStorage.getItem('super_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      loadAdminData();
    }
  }, []);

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

  const loadAdminData = async () => {
    try {
      // 1. Fetch latest distinct account states for calculations & failed accounts
      const resLatest = await fetch('/api/db/list?latest=true');
      const dataLatest = await resLatest.json();
      
      // 2. Fetch raw audit history
      const resAll = await fetch('/api/db/list');
      const dataAll = await resAll.json();

      // 3. Fetch resellers list
      const resUsers = await fetch('/api/db/users');
      const dataUsers = await resUsers.json();

      if (dataLatest.success && dataAll.success) {
        setLatestLogs(dataLatest.data);
        setAllLogs(dataAll.data);
        
        let successful = 0;
        let failed = 0;
        let rev1Year = 0;
        let rev4Year = 0;
        
        dataLatest.data.forEach((log: any) => {
          if (log.spanelStatus === 'success') {
            successful++;
            const plan = (log.mangoName || '').toLowerCase();
            if (plan.includes('4 year') || plan.includes('4-year') || plan.includes('4years')) {
              rev4Year += 2500;
            } else {
              rev1Year += 650;
            }
          } else if (log.spanelStatus === 'failed') {
            failed++;
          }
        });

        setStats({
          successful,
          failed,
          rev1Year,
          rev4Year,
          totalRev: rev1Year + rev4Year,
        });
      }

      if (dataUsers.success) {
        setResellers(dataUsers.data);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('super_auth');
    localStorage.removeItem('super_user');
    window.location.reload();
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
        loadAdminData();
        return;
      }
    }


    setProcessingIndex(null);
    setBulkData([]);
    setLoading(false);
    setBulkStepMessage('');
    setProvisionStatus({ type: 'success', message: `Bulk processing complete! ${successCount} accounts created.` });
    loadAdminData();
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
      loadAdminData();
    } catch (err: any) {
      setProvisionStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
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
        importForm.assignedReseller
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
        assignedReseller: 'superadmin',
      }));
      loadAdminData();
    } catch (err: any) {
      setImportStatus({ type: 'error', message: err.message });
    } finally {
      setImportLoading(false);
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

      // Direct column mapping for tab-separated formats matching the user's format (6 or 7 columns)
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
        // Fallback heuristic parsing for irregular spacing/formats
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
          'Mango Name': plan || '', // will fall back to bulk plan dropdown if empty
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
          importAssignedResellerBulk === 'superadmin' ? null : importAssignedResellerBulk
        );
        successCount++;
      } catch (err: any) {
        console.error(err);
        setImportStatus({ type: 'error', message: `Error at row ${i+1}: ${err.message}` });
        setImportLoading(false);
        loadAdminData();
        return;
      }
    }

    setImportProcessingIndex(null);
    setImportBulkData([]);
    setImportLoading(false);
    setImportStatus({ type: 'success', message: `Bulk import complete! ${successCount} existing accounts imported.` });
    setImportAssignedResellerBulk('superadmin');
    setImportAssignedPlanBulk('1 Year Wordpress Hosting');
    loadAdminData();
  };

  const handleCreateReseller = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewResellerStatus({ type: null, message: '' });

    if (!newReseller.username || !newReseller.password || !newReseller.displayName) {
      setNewResellerStatus({ type: 'error', message: 'All fields are required' });
      return;
    }

    try {
      const res = await fetch('/api/db/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReseller),
      });

      const data = await res.json();
      if (data.success) {
        setNewResellerStatus({ type: 'success', message: `Reseller ${newReseller.displayName} created successfully!` });
        setNewReseller({ username: '', password: '', displayName: '', role: 'reseller' });
        loadAdminData(); // Refresh list
      } else {
        setNewResellerStatus({ type: 'error', message: data.error || 'Failed to create reseller' });
      }
    } catch (err: any) {
      setNewResellerStatus({ type: 'error', message: 'Network error. Try again.' });
    }
  };

  // Styles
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

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#000', color: '#666', fontFamily: 'system-ui, sans-serif' }}>
        Verifying Identity...
      </div>
    );
  }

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

  // Group all logs into batches dynamically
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

    // 7. Time Rotator Filter ('all' | 'today' | 'yesterday' | 'week' | 'month')
    if (timeRotator !== 'all') {
      const now = new Date();
      
      // Local date strings
      const todayLocalStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const yesterdayObj = new Date(now);
      yesterdayObj.setDate(now.getDate() - 1);
      const yesterdayLocalStr = `${yesterdayObj.getFullYear()}-${String(yesterdayObj.getMonth() + 1).padStart(2, '0')}-${String(yesterdayObj.getDate()).padStart(2, '0')}`;

      // UTC date strings
      const todayUtcStr = now.toISOString().split('T')[0];
      const yesterdayUtcStr = yesterdayObj.toISOString().split('T')[0];

      list = list.filter((item: any) => {
        const { dateStr, dateObj } = parseLogDate(item.createdAt);

        if (timeRotator === 'today') {
          if (dateStr === todayLocalStr || dateStr === todayUtcStr) return true;
          if (dateObj) {
            const diffHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60);
            return diffHours >= -6 && diffHours <= 24;
          }
          return false;
        }
        if (timeRotator === 'yesterday') {
          if (dateStr === yesterdayLocalStr || dateStr === yesterdayUtcStr) return true;
          if (dateObj) {
            const diffHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60);
            return diffHours > 24 && diffHours <= 48;
          }
          return false;
        }
        if (timeRotator === 'week' && dateObj) {
          const diffTime = Math.abs(now.getTime() - dateObj.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return diffDays <= 7;
        }
        if (timeRotator === 'month' && dateObj) {
          const diffTime = Math.abs(now.getTime() - dateObj.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return diffDays <= 30;
        }
        return true;
      });
    }

    return list;
  })();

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

  const filteredFailed = applySearchFilter(failedAccounts);
  const filteredAudit = applySearchFilter(allLogs);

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
            DeploidX Executive Hub
          </h1>
          <p style={{ color: '#555', fontSize: '0.95rem', margin: '0.2rem 0 0 0', fontWeight: '500' }}>
            Corporate Infrastructure Oversight Panel
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: '800' }}>{user.displayName}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: '900', textTransform: 'uppercase' }}>Super Administrator</div>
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

      {/* Revenue & KPI Dashboard Grid */}
      <div style={{ width: '100%', maxWidth: '1200px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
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
        <div className="admin-card cyan-glow">
          <div style={kpiLabelStyle}>Revenue (1-Year)</div>
          <div style={kpiValueStyle}>₹{stats.rev1Year.toLocaleString('en-IN')}</div>
          <div style={kpiSubStyle}>{stats.rev1Year / 650} Plans @ ₹650</div>
        </div>
        <div className="admin-card purple-glow">
          <div style={kpiLabelStyle}>Revenue (4-Year)</div>
          <div style={kpiValueStyle}>₹{stats.rev4Year.toLocaleString('en-IN')}</div>
          <div style={kpiSubStyle}>{stats.rev4Year / 2500} Plans @ ₹2,500</div>
        </div>
        <div className="admin-card gold-glow">
          <div style={kpiLabelStyle}>Gross Earnings</div>
          <div style={{ ...kpiValueStyle, color: '#ffb300' }}>₹{stats.totalRev.toLocaleString('en-IN')}</div>
          <div style={kpiSubStyle}>Total Gross Revenue</div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <button onClick={() => changeTab('provision')} style={adminTab === 'provision' ? activeTabStyle : inactiveTabStyle}>Provision Accounts</button>
        <button onClick={() => changeTab('import')} style={adminTab === 'import' ? activeTabStyle : inactiveTabStyle}>Import Existing</button>
        <button onClick={() => changeTab('batches')} style={adminTab === 'batches' ? activeTabStyle : inactiveTabStyle}>Batch History</button>
        <button onClick={() => changeTab('created')} style={adminTab === 'created' ? activeTabStyle : inactiveTabStyle}>Created Accounts ({createdAccounts.length})</button>
        <button onClick={() => changeTab('kpi')} style={adminTab === 'kpi' ? activeTabStyle : inactiveTabStyle}>Failed Accounts ({failedAccounts.length})</button>
        <button onClick={() => changeTab('resellers')} style={adminTab === 'resellers' ? activeTabStyle : inactiveTabStyle}>Reseller Accounts</button>
        <button onClick={() => changeTab('audit')} style={adminTab === 'audit' ? activeTabStyle : inactiveTabStyle}>Audit Trail ({allLogs.length})</button>

        <a href="/records" style={{ ...inactiveTabStyle, textDecoration: 'none', marginLeft: 'auto' }}>Open Full Archive →</a>
      </div>

      {/* Global search bar for list tabs */}
      {(adminTab === 'created' || adminTab === 'kpi' || adminTab === 'audit' || adminTab === 'batches') && (
        <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '2rem' }}>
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
                    <label style={labelStyle}>SPanel Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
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
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Domain Name</label>
                    <input
                      type="text"
                      placeholder="Optional domain name"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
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
                  {loading ? 'Processing...' : 'Launch Hosting Node'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: Import Existing Accounts */}
        {adminTab === 'import' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }} className="animate-fade-in">
            {/* Left Box: Bulk Excel Engine */}
            <div className="table-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Bulk Excel Import (Existing Accounts)</h2>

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
                    onChange={handleImportFileUpload}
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
                    placeholder="Format: Name, Email, Domain, Plan, Phone, Username, Password&#10;John Doe, john@example.com, john.com, 1 Year Plan, 9876543210, john1, pass123"
                    value={importRawText}
                    onChange={(e) => setImportRawText(e.target.value)}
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
                    onClick={handleParseImportBulkText}
                    disabled={importLoading || !importRawText.trim()}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'rgba(0,112,243,0.1)',
                      border: '1px solid rgba(0,112,243,0.3)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      cursor: (importLoading || !importRawText.trim()) ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center'
                    }}
                  >
                    ⚡ Parse & Queue Existing Accounts
                  </button>
                </div>
              </div>

              {/* Bulk Processing Progress / Status */}
              {importBulkData.length > 0 && (
                <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(0,112,243,0.03)', border: '1px solid rgba(0,112,243,0.1)', borderRadius: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div>
                      <label style={{ ...labelStyle, fontSize: '0.65rem' }}>Assign Default Owner / Reseller</label>
                      <select
                        value={importAssignedResellerBulk}
                        onChange={(e) => setImportAssignedResellerBulk(e.target.value)}
                        style={{ ...selectStyle, padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        <option value="superadmin">Use row creator username, or default to superadmin</option>
                        {resellers
                          .filter((r: any) => r.username !== 'superadmin')
                          .map((r: any) => (
                            <option key={r.id || r.username} value={r.username}>
                              Force assign to: {r.username} ({r.displayName || 'Reseller'})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ ...labelStyle, fontSize: '0.65rem' }}>Default Hosting Plan</label>
                      <select
                        value={importAssignedPlanBulk}
                        onChange={(e) => setImportAssignedPlanBulk(e.target.value)}
                        style={{ ...selectStyle, padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        <option value="1 Year Wordpress Hosting">1-Year Hosting Plan (₹650)</option>
                        <option value="4 Years Wordpress Hosting">4-Year Hosting Plan (₹2,500)</option>
                      </select>
                    </div>
                  </div>

                  {/* Queued Accounts Preview Table */}
                  <div style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '1.25rem', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                      <thead style={{ position: 'sticky', top: 0, background: '#0f0f11', color: '#888', zIndex: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <tr>
                          <th style={{ padding: '6px 8px', textAlign: 'left' }}>Client Name</th>
                          <th style={{ padding: '6px 8px', textAlign: 'left' }}>Email ID</th>
                          <th style={{ padding: '6px 8px', textAlign: 'left' }}>Username</th>
                          <th style={{ padding: '6px 8px', textAlign: 'left' }}>Password</th>
                          <th style={{ padding: '6px 8px', textAlign: 'left' }}>Domain</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importBulkData.map((row: any, idx: number) => {
                          const nameVal = row.name || row.Name || row.clientName || row.ClientName || '—';
                          const emailVal = row.email || row.Email || row.to || '—';
                          const userVal = row.username || row.Username || '—';
                          const passVal = row.password || row.Password || '—';
                          const domVal = row.domain || row.Domain || '—';
                          return (
                            <tr key={idx} style={{ 
                              borderBottom: '1px solid rgba(255,255,255,0.02)',
                              background: importProcessingIndex === idx ? 'rgba(0, 112, 243, 0.15)' : 'transparent',
                              color: importProcessingIndex === idx ? '#fff' : '#aaa'
                            }}>
                              <td style={{ padding: '6px 8px', fontWeight: 'bold' }}>{nameVal}</td>
                              <td style={{ padding: '6px 8px' }}>{emailVal}</td>
                              <td style={{ padding: '6px 8px', color: '#00d2ff' }}>{userVal}</td>
                              <td style={{ padding: '6px 8px', fontFamily: 'monospace' }}>{passVal}</td>
                              <td style={{ padding: '6px 8px' }}>{domVal}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800' }}>Queue ({importBulkData.length} records)</span>
                    <button
                      onClick={handleBulkImportProcess}
                      disabled={importLoading}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: '800',
                        cursor: importLoading ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {importLoading ? 'Importing...' : 'Start Bulk Import'}
                    </button>
                  </div>
                  {importLoading && importProcessingIndex !== null && (
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#888', marginBottom: '0.5rem' }}>
                        Importing record {importProcessingIndex + 1} of {importBulkData.length}: <strong>{importBulkData[importProcessingIndex].name || importBulkData[importProcessingIndex].clientName || importBulkData[importProcessingIndex].email || importBulkData[importProcessingIndex].to}</strong>
                      </div>
                      <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', background: 'var(--primary)', width: `${((importProcessingIndex) / importBulkData.length) * 100}%`, transition: 'width 0.3s ease' }} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {importStatus.message && (
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  textAlign: 'center',
                  background: importStatus.type === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                  color: importStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
                  border: `1px solid ${importStatus.type === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`,
                }}>
                  {importStatus.message}
                </div>
              )}
            </div>

            {/* Right Box: Single Existing Import Form */}
            <div className="table-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Import Single Existing Account</h2>
              <form onSubmit={handleSingleImport} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Client Name</label>
                    <input
                      type="text"
                      required
                      value={importForm.clientName}
                      onChange={(e) => setImportForm({ ...importForm, clientName: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Email ID</label>
                    <input
                      type="email"
                      required
                      value={importForm.to}
                      onChange={(e) => setImportForm({ ...importForm, to: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>User Name</label>
                    <input
                      type="text"
                      required
                      value={importForm.username}
                      onChange={(e) => setImportForm({ ...importForm, username: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Password</label>
                    <input
                      type="text"
                      required
                      value={importForm.password}
                      onChange={(e) => setImportForm({ ...importForm, password: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Domain Name</label>
                    <input
                      type="text"
                      placeholder="Optional domain name"
                      value={importForm.domain}
                      onChange={(e) => setImportForm({ ...importForm, domain: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <input
                      type="text"
                      placeholder="Optional phone number"
                      value={importForm.phone}
                      onChange={(e) => setImportForm({ ...importForm, phone: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Hosting Plan</label>
                    <select
                      value={importForm.selectedPlan}
                      onChange={(e) => setImportForm({ ...importForm, selectedPlan: e.target.value })}
                      style={selectStyle}
                    >
                      <option value="1 Year Wordpress Hosting">1-Year Hosting Plan (₹650)</option>
                      <option value="4 Years Wordpress Hosting">4-Year Hosting Plan (₹2,500)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Assign Owner / Reseller</label>
                    <select
                      value={importForm.assignedReseller}
                      onChange={(e) => setImportForm({ ...importForm, assignedReseller: e.target.value })}
                      style={selectStyle}
                    >
                      <option value="superadmin">superadmin (Super Admin)</option>
                      {resellers
                        .filter((r: any) => r.username !== 'superadmin')
                        .map((r: any) => (
                          <option key={r.id || r.username} value={r.username}>
                            {r.username} ({r.displayName || 'Reseller'})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={importLoading || !importForm.to}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '1rem',
                    fontSize: '0.95rem',
                    fontWeight: '800',
                    cursor: (importLoading || !importForm.to) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    opacity: (importLoading || !importForm.to) ? 0.5 : 1,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {importLoading ? 'Importing...' : 'Import Existing Account'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: Batch History */}
        {adminTab === 'batches' && (
          <div className="animate-fade-in" style={{ width: '100%', maxWidth: '1200px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>Provisioning Batch History</h2>
                <p style={{ fontSize: '0.85rem', color: '#666', margin: '4px 0 0 0' }}>Monitor, filter, and manage bulk account creations.</p>
              </div>
              {batches.length > 0 && (
                <div style={{ fontSize: '0.85rem', color: '#888', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  Total Batches: <strong style={{ color: '#fff' }}>{batches.length}</strong>
                </div>
              )}
            </div>

            {batches.length === 0 ? (
              <div style={{ background: '#0a0a0c', border: '1px solid #111', borderRadius: '12px', padding: '5rem 2rem', textAlign: 'center', color: '#555', fontWeight: '600' }}>
                No batch provisioning events recorded yet.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
                {batches.map((batch) => {
                  const total = batch.successCount + batch.failedCount;
                  const successPct = total > 0 ? (batch.successCount / total) * 100 : 0;
                  const failedPct = total > 0 ? (batch.failedCount / total) * 100 : 0;
                  const isSingle = batch.id === 'single';

                  return (
                    <div 
                      key={batch.id} 
                      style={{ 
                        background: '#0a0a0c', 
                        border: '1px solid rgba(255,255,255,0.04)', 
                        borderRadius: '12px', 
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
                      }}
                    >
                      <div>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                          <div>
                            <div style={{ 
                              fontSize: '0.95rem', 
                              fontWeight: '800', 
                              color: isSingle ? '#aaa' : '#ffb300',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}>
                              <span>{isSingle ? '👤 Individual Entries' : '📦 Bulk Import Batch'}</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#555', marginTop: '4px', fontFamily: 'monospace' }}>
                              {batch.id}
                            </div>
                          </div>
                          <span style={{ 
                            fontSize: '0.7rem', 
                            color: '#888',
                            background: 'rgba(255,255,255,0.05)',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            fontWeight: 'bold'
                          }}>
                            {getBatchTimeLabel(batch.id) || 'N/A'}
                          </span>
                        </div>

                        {/* Summary Data */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(255,255,255,0.01)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.02)' }}>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: '#666' }}>Created Date</div>
                            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#eee', marginTop: '2px' }}>
                              {new Date(batch.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: '#666' }}>Created By</div>
                            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0070f3', marginTop: '2px' }}>
                              {batch.createdBy}
                            </div>
                          </div>
                        </div>

                        {/* Counts info */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                          <span style={{ color: '#888' }}>Success Rate: <strong style={{ color: '#00e676' }}>{batch.successCount}</strong> / {total}</span>
                          {batch.failedCount > 0 && (
                            <span style={{ color: '#ff4d4d', fontWeight: 'bold' }}>{batch.failedCount} Failed</span>
                          )}
                        </div>

                        {/* Ratio visual progress bar */}
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', display: 'flex', overflow: 'hidden', marginBottom: '1.5rem' }}>
                          <div style={{ width: `${successPct}%`, background: '#00e676', transition: 'width 0.3s' }} />
                          <div style={{ width: `${failedPct}%`, background: '#ff4d4d', transition: 'width 0.3s' }} />
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                        <button
                          onClick={() => {
                            setSearchQuery(batch.id);
                            setAdminTab(batch.successCount > 0 ? 'created' : 'kpi');
                          }}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            background: 'rgba(0, 112, 243, 0.1)',
                            border: '1px solid rgba(0, 112, 243, 0.2)',
                            color: '#0070f3',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 112, 243, 0.15)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 112, 243, 0.1)';
                          }}
                        >
                          🔍 View Accounts
                        </button>
                        <button
                          onClick={() => handleDeleteBatch(batch.id, batch.items.map(item => item.id))}
                          style={{
                            padding: '8px 12px',
                            background: 'rgba(255, 77, 77, 0.08)',
                            border: '1px solid rgba(255, 77, 77, 0.15)',
                            color: '#ff4d4d',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 77, 77, 0.15)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 77, 77, 0.08)';
                          }}
                        >
                          🗑️ Delete Batch
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        
        {/* TAB: Created Accounts */}
        {adminTab === 'created' && (
          <div className="table-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Successful Account Deployments</h2>
              <button
                onClick={async () => {
                  try {
                    const res = await fetch('/api/trigger-spanel-10');
                    const data = await res.json();
                    alert(`SPanel API Trigger Executed Successfully for ${data.count || 10} accounts!`);
                    window.location.reload();
                  } catch (err: any) {
                    alert('Trigger Error: ' + err.message);
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #0070f3 0%, #00e676 100%)',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontWeight: '800',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(0,230,118,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                ⚡ Trigger SPanel Creation (10 Accounts)
              </button>
            </div>
            
            {/* Advanced Filters Panel */}
            <div style={{
              background: 'rgba(255,255,255,0.015)',
              border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: '16px',
              padding: '1.25rem',
              marginBottom: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)'
            }}>
              {/* Row 1: Time Preset Rotator + Date Picker + Month Picker */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                
                {/* Time Preset Rotator */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.75rem', color: '#888', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time Preset</label>
                  <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '3px' }}>
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'today', label: 'Today' },
                      { id: 'yesterday', label: 'Yesterday' },
                      { id: 'week', label: 'Week' },
                      { id: 'month', label: 'Month' }
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setTimeRotator(btn.id as any)}
                        style={{
                          background: timeRotator === btn.id ? 'linear-gradient(135deg, #0070f3 0%, #00e676 100%)' : 'transparent',
                          border: 'none',
                          color: timeRotator === btn.id ? '#fff' : '#888',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {btn.id === 'all' ? '🌐' : btn.id === 'today' ? '📅' : btn.id === 'yesterday' ? '⏳' : btn.id === 'week' ? '📊' : '📆'} {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Picker */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '155px' }}>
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

                {/* Month Picker */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '165px' }}>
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

              </div>

              {/* Row 2: Template Selector + Batch Selector + Reset Controls */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>

                {/* Template / Hosting Plan selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '200px' }}>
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

                {/* Batch Selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '200px' }}>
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
                        {b === 'single' ? 'Single Deployments' : getBatchTimeLabel(b)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* WordPress Status Selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: '1', minWidth: '200px' }}>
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

                {/* Reset button + Active Rotator indicator */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: '#888', fontWeight: 'bold' }}>
                    {filteredCreated.length === createdAccounts.length ? (
                      `Total: ${createdAccounts.length} accounts`
                    ) : (
                      `Showing ${filteredCreated.length} of ${createdAccounts.length} accounts`
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setFilterDate('');
                      setFilterMonth('');
                      setFilterTemplate('');
                      setFilterBatch('');
                      setFilterWp('');
                      setTimeRotator('all');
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
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  >
                    Clear Filters
                  </button>

                  {/* Visual Fine Rotator Indicator (Always spins to show rotator status) */}
                  <div 
                    title="Time/Template filter rotator is fully engaged and active"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(0,112,243,0.06)',
                      border: '1px solid rgba(0,112,243,0.15)',
                      color: '#0070f3',
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      cursor: 'help',
                    }}
                  >
                    <span style={{
                      display: 'inline-block',
                      animation: 'spin 4s linear infinite',
                      fontSize: '1rem',
                      lineHeight: '1',
                    }}>
                      🔄
                    </span>
                  </div>
                </div>

              </div>

            </div>
            {filteredCreated.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#555', fontWeight: '600' }}>
                {searchQuery ? 'No accounts matched your search terms.' : 'No created accounts registered.'}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={{ ...thStyle, width: '40px', padding: '1.25rem 0.5rem 1.25rem 1.25rem' }}>
                        <input
                          type="checkbox"
                          checked={filteredCreated.length > 0 && filteredCreated.every((item: any) => selectedIds.includes(item.id))}
                          onChange={() => {
                            const visibleIds = filteredCreated.map((item: any) => item.id);
                            const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
                            if (allSelected) {
                              setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
                            } else {
                              setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
                            }
                          }}
                          style={checkboxStyle}
                        />
                      </th>
                      <th style={{ ...thStyle, paddingLeft: '0.5rem' }}>Client Details</th>
                      <th style={thStyle}>Domain Name</th>
                      <th style={thStyle}>Credentials (User / Password)</th>
                      <th style={thStyle}>Server IP</th>
                      <th style={thStyle}>Provisioned By</th>
                      <th style={thStyle}>Batch</th>
                      <th style={thStyle}>Plan / Date</th>
                      <th style={thStyle}>WordPress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCreated.map((item: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '1.5rem 0.5rem 1.5rem 1.25rem', width: '40px' }}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() => handleSelectToggle(item.id)}
                            style={checkboxStyle}
                          />
                        </td>
                        <td style={{ ...tdStyle, paddingLeft: '0.5rem' }}>
                          <div style={{ fontWeight: '700' }}>{item.clientName || 'N/A'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#888' }}>{item.to}</div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ color: 'var(--primary)', fontWeight: '700' }}>{item.domain || '[No Domain]'}</div>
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
                                width: 'fit-content',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                transition: 'all 0.2s'
                              }}
                              onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(0,112,243,0.2)'; }}
                              onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(0,112,243,0.1)'; }}
                            >
                              🌐 Change Domain
                            </button>
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.85rem' }}>
                            <span style={{ color: '#aaa', fontWeight: 'bold' }}>Username: </span>
                            <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: '#00e676' }}>{item.username}</code>
                          </div>
                          <div style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                            <span style={{ color: '#aaa', fontWeight: 'bold' }}>Password: </span>
                            <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: '#ffb300' }}>{item.password}</code>
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.85rem', color: '#aaa', fontFamily: 'monospace' }}>{item.serverIp || 'N/A'}</div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ fontSize: '0.75rem', background: 'rgba(0,112,243,0.1)', color: 'var(--primary)', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                            {item.createdBy || 'system'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          {item.batchId ? (
                            <span 
                              onClick={() => setSearchQuery(item.batchId)}
                              style={{
                                fontSize: '0.75rem',
                                background: 'rgba(255, 179, 0, 0.08)',
                                color: '#ffb300',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                border: '1px solid rgba(255, 179, 0, 0.2)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              title="Click to filter by this batch"
                            >
                              📦 {getBatchTimeLabel(item.batchId)}
                            </span>
                          ) : (
                            <span style={{ color: '#444' }}>—</span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.8rem', color: '#aaa' }}>{item.mangoName || 'CUSTOM'}</div>
                          <div style={{ fontSize: '0.7rem', color: '#444', fontWeight: 'bold', marginTop: '4px' }}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>
                            <input
                              type="checkbox"
                              checked={item.wpInstalled === 1}
                              onChange={(e) => handleWpInstalledToggle(item.id, e.target.checked)}
                              style={checkboxStyle}
                            />
                            <span style={{ fontSize: '0.8rem', color: item.wpInstalled === 1 ? '#00e676' : '#888' }}>
                              {item.wpInstalled === 1 ? 'Installed' : 'Not Installed'}
                            </span>
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}
          </div>
        )}
        
        {/* TAB 1: Failed Accounts */}
        {adminTab === 'kpi' && (
          <div className="table-card animate-fade-in">
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Failed Accounts Section</h2>
            {filteredFailed.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#555', fontWeight: '600' }}>
                {searchQuery ? 'No failed accounts matched your search terms.' : 'No failed accounts registered. System is fully operational.'}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={{ ...thStyle, width: '40px', padding: '1.25rem 0.5rem 1.25rem 1.25rem' }}>
                        <input
                          type="checkbox"
                          checked={filteredFailed.length > 0 && filteredFailed.every((item: any) => selectedIds.includes(item.id))}
                          onChange={() => {
                            const visibleIds = filteredFailed.map((item: any) => item.id);
                            const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
                            if (allSelected) {
                              setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
                            } else {
                              setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
                            }
                          }}
                          style={checkboxStyle}
                        />
                      </th>
                      <th style={{ ...thStyle, paddingLeft: '0.5rem' }}>Client</th>
                      <th style={thStyle}>Identity Node (Domain/Username)</th>
                      <th style={thStyle}>Reseller</th>
                      <th style={thStyle}>Batch</th>
                      <th style={thStyle}>Failure Diagnostics</th>
                      <th style={thStyle}>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFailed.map((item: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '1.5rem 0.5rem 1.5rem 1.25rem', width: '40px' }}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() => handleSelectToggle(item.id)}
                            style={checkboxStyle}
                          />
                        </td>
                        <td style={{ ...tdStyle, paddingLeft: '0.5rem' }}>
                          <div style={{ fontWeight: '700' }}>{item.clientName}</div>
                          <div style={{ fontSize: '0.75rem', color: '#555' }}>{item.to}</div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ color: 'var(--primary)', fontWeight: '700' }}>{item.domain || '[No Domain]'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#555' }}>User: {item.username}</div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ fontSize: '0.75rem', background: 'rgba(0,112,243,0.1)', color: 'var(--primary)', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                            {item.createdBy || 'system'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          {item.batchId ? (
                            <span 
                              onClick={() => setSearchQuery(item.batchId)}
                              style={{
                                fontSize: '0.75rem',
                                background: 'rgba(255, 179, 0, 0.08)',
                                color: '#ffb300',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                border: '1px solid rgba(255, 179, 0, 0.2)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              title="Click to filter by this batch"
                            >
                              📦 {getBatchTimeLabel(item.batchId)}
                            </span>
                          ) : (
                            <span style={{ color: '#444' }}>—</span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          <div style={{ color: '#ff4d4d', fontSize: '0.8rem', fontWeight: '600', maxWidth: '350px', wordBreak: 'break-word' }}>
                            {item.spanelError || 'Unknown exception on provisioning.'}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.8rem', color: '#444', fontWeight: 'bold' }}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Reseller Accounts */}
        {adminTab === 'resellers' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }} className="animate-fade-in">
            {/* Users List */}
            <div className="table-card">
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Authorized User Directory</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={thStyle}>Display Name</th>
                      <th style={thStyle}>Username</th>
                      <th style={thStyle}>Privilege Role</th>
                      <th style={thStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resellers.map((item: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={tdStyle}>
                          <div style={{ fontWeight: '700' }}>{item.displayName}</div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontFamily: 'monospace', color: '#888' }}>{item.username}</div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{
                            fontSize: '0.7rem',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontWeight: '900',
                            textTransform: 'uppercase',
                            background: item.role === 'super_admin' ? 'rgba(255, 179, 0, 0.1)' : 'rgba(0, 230, 118, 0.1)',
                            color: item.role === 'super_admin' ? '#ffb300' : 'var(--success)',
                            border: `1px solid ${item.role === 'super_admin' ? 'rgba(255, 179, 0, 0.2)' : 'rgba(0, 230, 118, 0.2)'}`
                          }}>
                            {item.role === 'super_admin' ? 'Super Admin' : 'Reseller'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ color: '#444', fontSize: '0.8rem', fontWeight: 'bold' }}>Default System Node</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Create Form */}
            <div className="table-card" style={{ height: 'fit-content' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Register New Admin</h2>
              <form onSubmit={handleCreateReseller} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={labelStyle}>Display Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Reseller 2"
                    value={newReseller.displayName}
                    onChange={(e) => setNewReseller({ ...newReseller, displayName: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Username</label>
                  <input
                    type="text"
                    placeholder="e.g. reseller2"
                    value={newReseller.username}
                    onChange={(e) => setNewReseller({ ...newReseller, username: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Security Key</label>
                  <input
                    type="password"
                    placeholder="Password"
                    value={newReseller.password}
                    onChange={(e) => setNewReseller({ ...newReseller, password: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Access Role</label>
                  <select
                    value={newReseller.role}
                    onChange={(e) => setNewReseller({ ...newReseller, role: e.target.value as any })}
                    style={selectStyle}
                  >
                    <option value="reseller">Reseller Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                {newResellerStatus.message && (
                  <div style={{
                    padding: '10px',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    textAlign: 'center',
                    background: newResellerStatus.type === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                    color: newResellerStatus.type === 'success' ? 'var(--success)' : 'var(--error)',
                    border: `1px solid ${newResellerStatus.type === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`
                  }}>
                    {newResellerStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  style={{
                    padding: '1rem',
                    background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Provision Account
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Audit Trail */}
        {adminTab === 'audit' && (
          <div className="table-card animate-fade-in">
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Comprehensive System Audit History</h2>
            {filteredAudit.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#555', fontWeight: '600' }}>
                No audit entries matched your search terms.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={{ ...thStyle, width: '40px', padding: '1.25rem 0.5rem 1.25rem 1.25rem' }}>
                        <input
                          type="checkbox"
                          checked={filteredAudit.length > 0 && filteredAudit.slice(0, 100).every((item: any) => selectedIds.includes(item.id))}
                          onChange={() => {
                            const visibleIds = filteredAudit.slice(0, 100).map((item: any) => item.id);
                            const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
                            if (allSelected) {
                              setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
                            } else {
                              setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
                            }
                          }}
                          style={checkboxStyle}
                        />
                      </th>
                      <th style={{ ...thStyle, paddingLeft: '0.5rem' }}>Client</th>
                      <th style={thStyle}>Domain/Username</th>
                      <th style={thStyle}>Selected Plan</th>
                      <th style={thStyle}>Authorized User</th>
                      <th style={thStyle}>Batch</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAudit.slice(0, 100).map((item: any, idx: number) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '1.5rem 0.5rem 1.5rem 1.25rem', width: '40px' }}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() => handleSelectToggle(item.id)}
                            style={checkboxStyle}
                          />
                        </td>
                        <td style={{ ...tdStyle, paddingLeft: '0.5rem' }}>
                          <div style={{ fontWeight: '700' }}>{item.clientName}</div>
                          <div style={{ fontSize: '0.75rem', color: '#555' }}>{item.to}</div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ color: 'var(--primary)', fontWeight: '700' }}>{item.domain || '[No Domain]'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#555' }}>User: {item.username}</div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', color: '#aaa', padding: '3px 8px', borderRadius: '6px' }}>
                            {item.mangoName || 'CUSTOM_PROVISION'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ fontSize: '0.75rem', background: 'rgba(0,112,243,0.1)', color: 'var(--primary)', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                            {item.createdBy || 'system'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          {item.batchId ? (
                            <span 
                              onClick={() => setSearchQuery(item.batchId)}
                              style={{
                                fontSize: '0.75rem',
                                background: 'rgba(255, 179, 0, 0.08)',
                                color: '#ffb300',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                border: '1px solid rgba(255, 179, 0, 0.2)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              title="Click to filter by this batch"
                            >
                              📦 {getBatchTimeLabel(item.batchId)}
                            </span>
                          ) : (
                            <span style={{ color: '#444' }}>—</span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          <span style={{
                            fontSize: '0.65rem',
                            fontWeight: '900',
                            textTransform: 'uppercase',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: item.spanelStatus === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                            color: item.spanelStatus === 'success' ? 'var(--success)' : 'var(--error)',
                            border: `1px solid ${item.spanelStatus === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`
                          }}>
                            {item.spanelStatus === 'success' ? 'SUCCESS' : 'FAILED'}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.8rem', color: '#444', fontWeight: 'bold' }}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                          </div>
                        </td>
                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Sticky Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 15, 18, 0.85)',
          backdropFilter: 'blur(15px)',
          border: '1px solid rgba(255, 77, 77, 0.3)',
          borderRadius: '16px',
          padding: '1rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '2rem',
          boxShadow: '0 20px 40px rgba(255, 77, 77, 0.15), 0 0 50px rgba(0,0,0,0.8)',
          zIndex: 1000,
          animation: 'slideUp 0.3s ease-out forwards',
        }}>
          <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ff4d4d' }}>
            {selectedIds.length} {selectedIds.length === 1 ? 'Record' : 'Records'} Selected
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setSelectedIds([])}
              style={{
                padding: '0.6rem 1.2rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                color: '#aaa',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '0.8rem',
                transition: 'all 0.3s ease',
              }}
              onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
              onMouseOut={(e) => e.currentTarget.style.color = '#aaa'}
            >
              Cancel
            </button>
            <button
              onClick={handleBulkSendEmails}
              style={{
                padding: '0.6rem 1.5rem',
                background: 'linear-gradient(135deg, #0070f3 0%, #0025f3 100%)',
                border: 'none',
                borderRadius: '10px',
                color: '#fff',
                fontWeight: '800',
                cursor: 'pointer',
                fontSize: '0.8rem',
                boxShadow: '0 4px 12px rgba(0, 112, 243, 0.2)',
                transition: 'all 0.3s ease',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 112, 243, 0.4)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 112, 243, 0.2)';
              }}
            >
              ✉️ Send Welcome Emails
            </button>
            <button
              onClick={handleBulkDelete}
              style={{
                padding: '0.6rem 1.5rem',
                background: 'linear-gradient(135deg, #ff4d4d 0%, #d32f2f 100%)',
                border: 'none',
                borderRadius: '10px',
                color: '#fff',
                fontWeight: '800',
                cursor: 'pointer',
                fontSize: '0.8rem',
                boxShadow: '0 4px 12px rgba(255, 77, 77, 0.2)',
                transition: 'all 0.3s ease',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 15px rgba(255, 77, 77, 0.4)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 77, 77, 0.2)';
              }}
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Bulk Email Progress Modal */}
      {isSendingBulkEmails && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(10px)',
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
            maxWidth: '650px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
            overflow: 'hidden'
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
                  <span>✉️</span> Sending Bulk Emails
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#888' }}>
                  Dispatching welcome credentials to selected accounts.
                </p>
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.05)',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                color: '#fff',
                fontWeight: '700'
              }}>
                {currentSendingIndex + 1} / {bulkEmailStatusList.length}
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)' }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                width: `${((currentSendingIndex + 1) / bulkEmailStatusList.length) * 100}%`,
                transition: 'width 0.3s ease'
              }} />
            </div>

            {/* Logs Area */}
            <div style={{
              flex: 1,
              padding: '1.5rem 2rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {bulkEmailStatusList.map((item, idx) => (
                <div key={idx} style={{
                  padding: '12px 16px',
                  background: idx === currentSendingIndex ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.02)',
                  border: idx === currentSendingIndex ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.04)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#eee', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.clientName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.to} • {item.domain}
                    </div>
                  </div>
                  <div>
                    {item.status === 'pending' && (
                      <span style={{ fontSize: '0.75rem', color: '#777', background: 'rgba(255,255,255,0.02)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', fontWeight: '600' }}>
                        Pending
                      </span>
                    )}
                    {item.status === 'sending' && (
                      <span style={{ fontSize: '0.75rem', color: '#3b82f6', background: 'rgba(59,130,246,0.1)', padding: '4px 10px', borderRadius: '20px', fontWeight: '700', border: '1px solid rgba(59,130,246,0.2)' }}>
                        Sending...
                      </span>
                    )}
                    {item.status === 'sent' && (
                      <span style={{ fontSize: '0.75rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '4px 10px', borderRadius: '20px', fontWeight: '700', border: '1px solid rgba(16,185,129,0.2)' }}>
                        ✓ Sent
                      </span>
                    )}
                    {item.status === 'failed' && (
                      <span style={{ fontSize: '0.75rem', color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '4px 10px', borderRadius: '20px', fontWeight: '700', border: '1px solid rgba(239,68,68,0.2)' }} title={item.error}>
                        ✗ Failed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1.5rem 2rem',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              justifyContent: 'flex-end',
              background: 'rgba(0,0,0,0.2)'
            }}>
              <button
                disabled={currentSendingIndex < bulkEmailStatusList.length - 1}
                onClick={() => {
                  setIsSendingBulkEmails(false);
                  setBulkEmailStatusList([]);
                  setCurrentSendingIndex(-1);
                }}
                style={{
                  padding: '0.75rem 2rem',
                  background: currentSendingIndex < bulkEmailStatusList.length - 1 
                    ? 'rgba(255,255,255,0.02)' 
                    : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  color: currentSendingIndex < bulkEmailStatusList.length - 1 ? '#555' : '#fff',
                  fontWeight: '800',
                  cursor: currentSendingIndex < bulkEmailStatusList.length - 1 ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem',
                  boxShadow: currentSendingIndex < bulkEmailStatusList.length - 1 ? 'none' : '0 4px 12px rgba(59,130,246,0.3)'
                }}
              >
                {currentSendingIndex < bulkEmailStatusList.length - 1 ? 'Sending...' : 'Close & Done'}
              </button>
            </div>

          </div>
        </div>
      )}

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
                <label htmlFor="newDomainInput" style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: '#888', fontWeight: '900', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>New Domain Name</label>
                <input
                  id="newDomainInput"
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
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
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

