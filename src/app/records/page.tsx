'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';

export default function Records() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [user, setUser] = useState<any>(null);

  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [copying, setCopying] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds([]);
  }, [search]);

  const handleSelectToggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const confirmMessage = `Are you sure you want to permanently delete the ${selectedIds.length} selected record(s)? This will only remove them from the database archive and cannot be undone.`;
    if (!window.confirm(confirmMessage)) return;

    setLoading(true);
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
        alert(`Successfully deleted ${selectedIds.length} records.`);
        setSelectedIds([]);
        await fetchRecords();
      } else {
        alert(data.error || 'Failed to delete records.');
      }
    } catch (err: any) {
      alert('Network error occurred while trying to delete records.');
    } finally {
      setLoading(false);
    }
  };

  const handleWpInstalledToggle = async (id: string, checked: boolean) => {
    // Optimistic UI update
    const updateRecords = (list: any[]) =>
      list.map(item => (item.id === id ? { ...item, wpInstalled: checked ? 1 : 0 } : item));

    setRecords(prev => updateRecords(prev));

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
        const revertRecords = (list: any[]) =>
          list.map(item => (item.id === id ? { ...item, wpInstalled: checked ? 0 : 1 } : item));
        setRecords(prev => revertRecords(prev));
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating WordPress status');
      // Revert UI on failure
      const revertRecords = (list: any[]) =>
        list.map(item => (item.id === id ? { ...item, wpInstalled: checked ? 0 : 1 } : item));
      setRecords(prev => revertRecords(prev));
    }
  };

  const checkboxStyle = {
    width: '16px',
    height: '16px',
    accentColor: '#0070f3',
    cursor: 'pointer',
  };


  const fallbackCopyTextToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    
    // Ensure it's not visible
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setCopying(true);
        setTimeout(() => setCopying(false), 2000);
      }
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
    }
    
    document.body.removeChild(textArea);
  };

  const copyToWhatsApp = (r: any) => {
    const message = `*Hi ${r.clientName || 'Client'}, your hosting account is ready!* 🚀

*Account Details:*
--------------------------
*Client Email:* ${r.to || 'N/A'}
*Domain:* ${r.domain || 'N/A'}
*Username:* ${r.username}
*Password:* ${r.password}
*Control Panel:* ${r.panelUrl}
*Server IP:* ${r.serverIp}

*Name Servers:*
- ns1.deploidx.com
- ns2.deploidx.com

*Support:* +91 95918 49584
--------------------------
_Team DeploidX_`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).then(() => {
        setCopying(true);
        setTimeout(() => setCopying(false), 2000);
      }).catch(() => {
        fallbackCopyTextToClipboard(message);
      });
    } else {
      fallbackCopyTextToClipboard(message);
    }
  };


  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const resellerUser = localStorage.getItem('reseller_user');
    const superUser = localStorage.getItem('super_user');
    const resellerAuth = localStorage.getItem('reseller_auth') === 'true';
    const superAuth = localStorage.getItem('super_auth') === 'true';

    if (superAuth && superUser) {
      setUser(JSON.parse(superUser));
      setAuthorized(true);
    } else if (resellerAuth && resellerUser) {
      setUser(JSON.parse(resellerUser));
      setAuthorized(true);
    } else {
      setAuthorized(false);
      window.location.href = '/';
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchRecords();
    }
  }, [user]);

  const fetchRecords = async () => {
    try {
      const url = `/api/db/list`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setRecords(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch records:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = records.filter(r => {
    const s = search.toLowerCase();
    return (
      r.clientName?.toLowerCase().includes(s) ||
      r.to?.toLowerCase().includes(s) ||
      r.domain?.toLowerCase().includes(s) ||
      r.username?.toLowerCase().includes(s) ||
      r.mangoName?.toLowerCase().includes(s) ||
      r.serverIp?.toLowerCase().includes(s) ||
      r.createdBy?.toLowerCase().includes(s) ||
      r.batchId?.toLowerCase().includes(s)
    );
  });

  const exportToExcel = () => {
    try {
      const exportData = filteredRecords.map((r, index) => ({
        'S.No': index + 1,
        'Client Name': r.clientName || '',
        'Client Email': r.to || '',
        'Phone': r.phone || '',
        'Domain Name': r.domain || '',
        'Parent Website': r.yourWebsite || '',
        'Username': r.username || '',
        'Password': r.password || '',
        'Control Panel URL': r.panelUrl || '',
        'Server IP': r.serverIp || '',
        'Plan Name': r.mangoName || 'CUSTOM_PROVISION',
        'SPanel Status': r.spanelStatus === 'success' ? 'Success' : (r.spanelStatus === 'failed' ? 'Failed' : r.spanelStatus || 'Pending'),
        'Email Status': r.emailStatus === 'sent' ? 'Sent' : (r.emailStatus === 'failed' ? 'Failed' : r.emailStatus || 'Pending'),
        'SPanel Error Log': r.spanelError || 'None',
        'Created By': r.createdBy || 'system',
        'WordPress Status': r.wpInstalled === 1 ? 'Installed' : 'Not Installed',
        'Date Created': r.createdAt ? new Date(r.createdAt).toISOString().replace('T', ' ').substring(0, 19) : ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Auto-fit column widths
      if (exportData.length > 0) {
        const cols = Object.keys(exportData[0]).map(key => {
          let maxLen = key.length;
          exportData.forEach(row => {
            const val = row[key as keyof typeof row];
            if (val !== undefined && val !== null) {
              const strLen = String(val).length;
              if (strLen > maxLen) {
                maxLen = strLen;
              }
            }
          });
          return { wch: Math.min(Math.max(maxLen + 3, 10), 60) }; // Padding of 3, max width 60, min width 10
        });
        worksheet['!cols'] = cols;

        // Add auto-filters
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');
        worksheet['!autofilter'] = { ref: XLSX.utils.encode_range(range) };

        // Freeze headers
        worksheet['!views'] = [
          { state: 'frozen', ySplit: 1, activePane: 'bottomLeft', pane: 'bottomLeft' }
        ];
      }

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Accounts');
      
      const fileName = `Accounts_Archive_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Failed to export to Excel:', error);
      alert('Failed to export to Excel.');
    }
  };


  if (authorized === null) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#000', color: '#666', fontFamily: 'system-ui, sans-serif' }}>
        Verifying Security Credentials...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#000', color: '#ff4d4d', fontFamily: 'system-ui, sans-serif' }}>
        Unauthorized Access. Redirecting...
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
      background: 'radial-gradient(circle at top right, #0a0a0a 0%, #000 100%)',
    }}>
      {/* Header Section */}
      <div style={{ width: '100%', maxWidth: '1200px', marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ 
            fontSize: '3.5rem', 
            fontWeight: '900', 
            letterSpacing: '-0.04em',
            margin: 0,
            background: 'linear-gradient(135deg, #fff 0%, #666 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Account Archive
          </h1>
          <p style={{ color: '#444', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '500' }}>
            High-Speed Infrastructure Management Console
          </p>
        </div>
        <Link href="/" style={{
          padding: '1rem 2rem',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          color: '#888',
          textDecoration: 'none',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }} className="back-btn">
          <span>←</span> Return to Provisioner
        </Link>
      </div>

      {/* Super Search Hub */}
      <div style={{ 
        width: '100%', 
        maxWidth: '1200px', 
        marginBottom: '2rem',
        position: 'sticky',
        top: '2rem',
        zIndex: 100
      }}>
        <div style={{
          background: 'rgba(20, 20, 20, 0.6)',
          backdropFilter: 'blur(20px)',
          padding: '1.5rem',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          display: 'flex',
          gap: '1.5rem',
          alignItems: 'center'
        }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              placeholder="Search by Name, Email, Domain, or Plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '1.25rem 1.5rem',
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(0, 112, 243, 0.2)',
                borderRadius: '16px',
                color: '#fff',
                fontSize: '1.2rem',
                fontWeight: '500',
                outline: 'none',
                transition: 'all 0.3s ease',
              }}
              className="search-input"
            />
            <div style={{ 
              position: 'absolute', 
              right: '1.5rem', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: 'var(--primary)',
              fontSize: '0.8rem',
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }}>
              {filteredRecords.length} Active Results
            </div>
          </div>
          <button
            onClick={exportToExcel}
            style={{
              padding: '1.25rem 2rem',
              background: 'linear-gradient(135deg, #107c41 0%, #0b5930 100%)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '16px',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 15px rgba(16, 124, 65, 0.2)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(16, 124, 65, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(16, 124, 65, 0.2)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export Excel
          </button>
        </div>
      </div>

      {/* Results Grid/Table Container */}
      <div className="glass animate-fade-in" style={{
        width: '100%',
        maxWidth: '1200px',
        padding: '0',
        overflow: 'hidden',
        boxShadow: '0 40px 100px rgba(0,0,0,0.8)',
        border: '1px solid rgba(255,255,255,0.03)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.01)' }}>
                {user?.role === 'super_admin' && (
                  <th style={{ ...tableHeaderStyle, width: '40px', padding: '1.25rem 0.5rem 1.25rem 1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={filteredRecords.length > 0 && filteredRecords.every((item: any) => selectedIds.includes(item.id))}
                      onChange={() => {
                        const visibleIds = filteredRecords.map((item: any) => item.id);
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
                )}
                <th style={{ ...tableHeaderStyle, width: '25%', paddingLeft: user?.role === 'super_admin' ? '0.5rem' : '1.5rem' }}>Client Entity</th>
                <th style={{ ...tableHeaderStyle, width: '25%' }}>Infrastructure</th>
                <th style={{ ...tableHeaderStyle, width: '15%' }}>Provisioning Plan</th>
                <th style={{ ...tableHeaderStyle, width: '15%' }}>Service Status</th>
                <th style={{ ...tableHeaderStyle, width: '15%' }}>WordPress</th>
                <th style={{ ...tableHeaderStyle, width: '10%' }}>Created By</th>
                <th style={{ ...tableHeaderStyle, width: '10%' }}>Batch</th>
                <th style={{ ...tableHeaderStyle, width: '10%' }}>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={user?.role === 'super_admin' ? 9 : 8} style={{ textAlign: 'center', padding: '10rem', color: '#222', fontSize: '1.5rem', fontWeight: '900' }}>Initializing Registry...</td></tr>
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan={user?.role === 'super_admin' ? 9 : 8} style={{ textAlign: 'center', padding: '10rem', color: '#222', fontSize: '1.5rem', fontWeight: '900' }}>No Data Found in Archive</td></tr>
              ) : (
                filteredRecords.map((r, i) => (
                  <tr 
                    key={i} 
                    onClick={() => setSelectedRecord(r)}
                    style={{ 
                       borderBottom: '1px solid rgba(255,255,255,0.02)', 
                       cursor: 'pointer',
                       transition: 'all 0.2s ease'
                    }} 
                    className="record-row"
                  >
                    {user?.role === 'super_admin' && (
                      <td style={{ padding: '2rem 0.5rem 2rem 1.5rem', width: '40px' }} onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(r.id)}
                          onChange={() => {
                            setSelectedIds(prev =>
                              prev.includes(r.id) ? prev.filter(x => x !== r.id) : [...prev, r.id]
                            );
                          }}
                          style={checkboxStyle}
                        />
                      </td>
                    )}
                    <td style={{ padding: '2rem 1.5rem', paddingLeft: user?.role === 'super_admin' ? '0.5rem' : '1.5rem' }}>
                      <div style={{ fontWeight: '800', color: '#fff', fontSize: '1.1rem', marginBottom: '0.3rem' }}>{r.clientName}</div>
                      <div style={{ fontSize: '0.85rem', color: '#555', letterSpacing: '0.02em' }}>{r.to}</div>
                    </td>

                    <td style={{ padding: '2rem 1.5rem' }}>
                      <div style={{ color: 'var(--primary)', fontSize: '1rem', fontWeight: '700', marginBottom: '0.3rem' }}>{r.domain}</div>
                      <div style={{ fontSize: '0.8rem', color: '#333' }}>
                        ID: <span style={{ color: '#666' }}>{r.username}</span> | NODE: <span style={{ color: '#666' }}>{r.serverIp}</span>
                      </div>
                    </td>
                    <td style={{ padding: '2rem 1.5rem' }}>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: '900',
                        color: '#aaa', 
                        background: 'rgba(255,255,255,0.03)', 
                        padding: '6px 12px', 
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.05)'
                      }}>
                        {r.mangoName || 'CUSTOM_PROVISION'}
                      </span>
                    </td>
                    <td style={{ padding: '2rem 1.5rem' }}>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <StatusBadge type={r.spanelStatus === 'success' ? 'success' : 'error'} label="SPanel" />
                        <StatusBadge type={r.emailStatus === 'sent' ? 'success' : 'error'} label="Email" />
                      </div>
                    </td>
                    <td style={{ padding: '2rem 1.5rem' }} onClick={e => e.stopPropagation()}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="checkbox"
                          checked={r.wpInstalled === 1}
                          onChange={(e) => handleWpInstalledToggle(r.id, e.target.checked)}
                          style={checkboxStyle}
                        />
                        <span style={{ fontSize: '0.8rem', color: r.wpInstalled === 1 ? '#00e676' : '#888', fontWeight: 'bold' }}>
                          {r.wpInstalled === 1 ? 'Installed' : 'Not Installed'}
                        </span>
                      </label>
                    </td>
                    <td style={{ padding: '2rem 1.5rem' }}>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: '900',
                        color: 'var(--primary)', 
                        background: 'rgba(0,112,243,0.08)', 
                        padding: '6px 12px', 
                        borderRadius: '8px',
                        border: '1px solid rgba(0,112,243,0.15)'
                      }}>
                        {r.createdBy || 'system'}
                      </span>
                    </td>
                    <td style={{ padding: '2rem 1.5rem' }} onClick={e => e.stopPropagation()}>
                      {r.batchId ? (
                        <span 
                          onClick={() => setSearch(r.batchId)}
                          style={{
                            fontSize: '0.75rem',
                            background: 'rgba(255, 179, 0, 0.08)',
                            color: '#ffb300',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontWeight: '900',
                            cursor: 'pointer',
                            border: '1px solid rgba(255, 179, 0, 0.2)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Filter by this batch"
                        >
                          📦 {r.batchId.startsWith('batch_') ? new Date(parseInt(r.batchId.replace('batch_', ''), 10)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : r.batchId}
                        </span>
                      ) : (
                        <span style={{ color: '#222' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '2rem 1.5rem', fontSize: '0.8rem', color: '#222', fontWeight: 'bold' }}>
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : (r.timestamp ? new Date(r.timestamp).toLocaleDateString() : '—')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(20px)'
        }} onClick={() => setSelectedRecord(null)}>
          <div style={{
            width: '100%',
            maxWidth: '550px',
            background: '#0a0a0a',
            padding: '3.5rem',
            borderRadius: '32px',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 50px 100px rgba(0,0,0,0.9)',
            position: 'relative'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ color: 'var(--primary)', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>
                Technical Dossier
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: '900', margin: 0, color: '#fff', letterSpacing: '-0.02em' }}>
                {selectedRecord.clientName || 'Unnamed Record'}
              </h2>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <DetailField label="SPanel Identity" value={selectedRecord.username} isCode />
                <DetailField label="System Secret" value={selectedRecord.password} isCode />
              </div>
              <DetailField label="Access Node IP" value={selectedRecord.serverIp} isCode />
              <DetailField label="Management Interface" value={selectedRecord.panelUrl} isLink />
              <DetailField label="Operational Domain" value={selectedRecord.domain} isLink />
              <DetailField label="Communication Node" value={selectedRecord.to} />
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '1rem', color: '#fff', userSelect: 'none' }}>
                  <input
                    type="checkbox"
                    checked={selectedRecord.wpInstalled === 1}
                    onChange={(e) => {
                      handleWpInstalledToggle(selectedRecord.id, e.target.checked);
                      setSelectedRecord((prev: any) => ({ ...prev, wpInstalled: e.target.checked ? 1 : 0 }));
                    }}
                    style={checkboxStyle}
                  />
                  <span style={{ fontSize: '0.95rem', color: selectedRecord.wpInstalled === 1 ? '#00e676' : '#888', fontWeight: 'bold' }}>
                    WordPress: {selectedRecord.wpInstalled === 1 ? 'Installed' : 'Not Installed'}
                  </span>
                </label>
              </div>
            </div>

            <button 
              onClick={() => copyToWhatsApp(selectedRecord)}
              style={{
                marginTop: '3.5rem',
                width: '100%',
                padding: '1.25rem',
                background: 'linear-gradient(135deg, var(--primary) 0%, #00d2ff 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '16px',
                cursor: 'pointer',
                fontWeight: '900',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                marginBottom: '1rem'
              }}
            >
              {copying ? '✅ Copied to Clipboard!' : '📋 Copy for WhatsApp'}
            </button>

            <button 
              onClick={() => setSelectedRecord(null)}
              style={{
                width: '100%',
                padding: '1.25rem',
                background: 'linear-gradient(135deg, #111 0%, #000 100%)',
                color: '#666',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '16px',
                cursor: 'pointer',
                fontWeight: '900',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = '#666';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
              }}
            >
              Terminate View
            </button>
          </div>
        </div>
      )}

      {/* Sticky Bulk Action Bar */}
      {user?.role === 'super_admin' && selectedIds.length > 0 && (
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
          <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ff4d4d', fontFamily: 'system-ui, sans-serif' }}>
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
                fontFamily: 'system-ui, sans-serif',
              }}
              onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
              onMouseOut={(e) => e.currentTarget.style.color = '#aaa'}
            >
              Cancel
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
                fontFamily: 'system-ui, sans-serif',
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

      <style jsx global>{`
        .record-row:hover {
          background: rgba(255,255,255,0.03);
          transform: scale(1.002);
        }
        .search-input:focus {
          border-color: var(--primary) !important;
          box-shadow: 0 0 40px rgba(0, 112, 243, 0.15) !important;
          background: rgba(0,0,0,0.4) !important;
        }
        .back-btn:hover {
          background: rgba(255,255,255,0.08) !important;
          color: #fff !important;
          transform: translateX(-5px);
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      <style jsx global>{`
        .record-row:hover {
          background: rgba(255,255,255,0.02);
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.5s ease forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }
      `}</style>
    </main>
  );
}

function StatusBadge({ type, label }: { type: 'success' | 'error', label: string }) {
  return (
    <div style={{
      fontSize: '0.6rem',
      fontWeight: '900',
      textTransform: 'uppercase',
      padding: '2px 6px',
      borderRadius: '4px',
      background: type === 'success' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 77, 77, 0.1)',
      color: type === 'success' ? 'var(--success)' : 'var(--error)',
      border: `1px solid ${type === 'success' ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 77, 77, 0.2)'}`,
    }}>
      {label}
    </div>
  );
}

function DetailField({ label, value, isCode, isLink }: { label: string, value: string, isCode?: boolean, isLink?: boolean }) {
  return (
    <div>
      <div style={{ fontSize: '0.7rem', fontWeight: '900', color: '#444', textTransform: 'uppercase', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>
        {label}
      </div>
      {isLink ? (
        <a href={value.startsWith('http') ? value : `http://${value}`} target="_blank" rel="noopener noreferrer" style={{
          fontSize: '1rem', color: 'var(--primary)', textDecoration: 'none', wordBreak: 'break-all'
        }}>
          {value}
        </a>
      ) : (
        <div style={{
          fontSize: '1rem',
          color: '#fff',
          fontFamily: isCode ? 'monospace' : 'inherit',
          background: isCode ? 'rgba(255,255,255,0.05)' : 'transparent',
          padding: isCode ? '4px 8px' : '0',
          borderRadius: '4px',
          wordBreak: 'break-all'
        }}>
          {value || 'N/A'}
        </div>
      )}
    </div>
  );
}

const tableHeaderStyle = {
  padding: '1.25rem',
  textAlign: 'left' as const,
  fontSize: '0.7rem',
  fontWeight: '900',
  color: '#444',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
};
