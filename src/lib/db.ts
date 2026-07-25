import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'super_admin' | 'reseller';
  displayName: string;
}

export interface ProvisioningLog {
  id: string;
  _id: string;
  createdAt: string;
  to: string;
  clientName: string;
  panelUrl: string;
  username: string;
  password: string;
  serverIp: string;
  yourWebsite: string;
  domain: string;
  phone: string;
  spanelStatus: string;
  spanelError: string;
  emailStatus: string;
  mangoName: string;
  createdBy: string;
  wpInstalled?: number;
  [key: string]: any;
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.sqlite');

let dbInstance: Database.Database | null = null;

function getDb(): Database.Database {
  if (!dbInstance) {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    
    dbInstance = new Database(DB_FILE);
    dbInstance.pragma('journal_mode = WAL');
    
    // Create the table with explicit columns corresponding to the JSON log structure.
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS provisioning_logs (
        id TEXT PRIMARY KEY,
        _id TEXT,
        createdAt TEXT,
        "to" TEXT,
        clientName TEXT,
        panelUrl TEXT,
        username TEXT,
        password TEXT,
        serverIp TEXT,
        yourWebsite TEXT,
        domain TEXT,
        phone TEXT,
        spanelStatus TEXT,
        spanelError TEXT,
        emailStatus TEXT,
        mangoName TEXT,
        createdBy TEXT DEFAULT 'system',
        wpInstalled INTEGER DEFAULT 0
      )
    `);
    
    // Ensure the createdBy column exists (migration helper)
    try {
      dbInstance.exec(`ALTER TABLE provisioning_logs ADD COLUMN createdBy TEXT DEFAULT 'system'`);
      console.log('Successfully altered provisioning_logs: added createdBy column.');
    } catch (e) {
      // Column already exists, safe to ignore
    }

    // Ensure the batchId column exists (migration helper)
    try {
      dbInstance.exec(`ALTER TABLE provisioning_logs ADD COLUMN batchId TEXT`);
      console.log('Successfully altered provisioning_logs: added batchId column.');
    } catch (e) {
      // Column already exists, safe to ignore
    }

    // Ensure the wpInstalled column exists (migration helper)
    try {
      dbInstance.exec(`ALTER TABLE provisioning_logs ADD COLUMN wpInstalled INTEGER DEFAULT 0`);
      console.log('Successfully altered provisioning_logs: added wpInstalled column.');
    } catch (e) {
      // Column already exists, safe to ignore
    }


    // Create the users table
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT,
        displayName TEXT
      )
    `);

    // Seed default users if the users table is empty
    const userCount = dbInstance.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    if (userCount && userCount.count === 0) {
      console.log('Seeding initial users...');
      const superAdminPass = process.env.DASHBOARD_PASSWORD || 'DeploidX2026!';
      
      const insertUser = dbInstance.prepare(`
        INSERT INTO users (id, username, password, role, displayName)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      // Super Admin
      insertUser.run(
        'superadmin-id-1',
        'admin_deploidx',
        superAdminPass,
        'super_admin',
        'Super Admin'
      );

      // Default Reseller
      insertUser.run(
        'reseller-id-1',
        'reseller1',
        'reseller123',
        'reseller',
        'Reseller 1'
      );
      
      console.log('Users seeded successfully.');
    }
    
    // Auto-migrate from db.json if database table is empty
    const jsonDbFile = path.join(DB_DIR, 'db.json');
    if (fs.existsSync(jsonDbFile)) {
      try {
        const stmt = dbInstance.prepare('SELECT COUNT(*) as count FROM provisioning_logs');
        const row = stmt.get() as { count: number } | undefined;
        const rowCount = row ? row.count : 0;
        
        if (rowCount === 0) {
          const fileData = fs.readFileSync(jsonDbFile, 'utf-8');
          const logs = JSON.parse(fileData);
          if (Array.isArray(logs) && logs.length > 0) {
            const insert = dbInstance.prepare(`
              INSERT INTO provisioning_logs (
                id, _id, createdAt, "to", clientName, panelUrl, username, password,
                serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName, createdBy
              ) VALUES (
                @id, @_id, @createdAt, @to, @clientName, @panelUrl, @username, @password,
                @serverIp, @yourWebsite, @domain, @phone, @spanelStatus, @spanelError, @emailStatus, @mangoName, 'system'
              )
            `);
            
            const insertMany = dbInstance.transaction((items: any[]) => {
              for (const item of items) {
                const param = {
                  id: item.id || item._id || '',
                  _id: item._id || item.id || '',
                  createdAt: item.createdAt || new Date().toISOString(),
                  to: item.to || '',
                  clientName: item.clientName || '',
                  panelUrl: item.panelUrl || '',
                  username: item.username || '',
                  password: item.password || '',
                  serverIp: item.serverIp || '',
                  yourWebsite: item.yourWebsite || '',
                  domain: item.domain || '',
                  phone: item.phone ? String(item.phone) : '',
                  spanelStatus: item.spanelStatus || '',
                  spanelError: item.spanelError || '',
                  emailStatus: item.emailStatus || '',
                  mangoName: item.mangoName || ''
                };
                insert.run(param);
              }
            });
            
            insertMany(logs);
            console.log(`Successfully migrated ${logs.length} records from db.json to db.sqlite`);
          }
        }
      } catch (migrationError) {
        console.error('Failed to migrate data from db.json to SQLite:', migrationError);
      }
    }
  }
  return dbInstance;
}

const HARDCODED_USERS: User[] = [
  { id: 'sa-1', username: 'admin_deploidx', password: 'oqhs6v687H0WUL4A!', role: 'super_admin', displayName: 'Super Admin' },
  { id: 'res-1', username: 'reseller1', password: 'reseller123', role: 'reseller', displayName: 'Reseller 1' },
  { id: 'res-2', username: 'reseller2', password: 'reseller456', role: 'reseller', displayName: 'Reseller 2' },
];

/**
 * Get user by username (for validation).
 */
export function getUser(username: string): User | null {
  const normUser = username.trim().toLowerCase();
  const hardcoded = HARDCODED_USERS.find(u => u.username === normUser);
  if (hardcoded) return hardcoded;

  const db = getDb();
  try {
    const row = db.prepare('SELECT * FROM users WHERE username = ?').get(normUser) as User | undefined;
    return row || null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

/**
 * Get all users (excluding password)
 */
export function getUsers(): User[] {
  const db = getDb();
  let dbUsers: User[] = [];
  try {
    dbUsers = db.prepare('SELECT id, username, role, displayName FROM users').all() as User[];
  } catch (error) {
    console.error('Error listing users:', error);
  }

  const all = [
    ...HARDCODED_USERS.map(u => ({ id: u.id, username: u.username, role: u.role, displayName: u.displayName })),
    ...dbUsers
  ];

  // Deduplicate
  const unique: User[] = [];
  const seen = new Set<string>();
  for (const u of all) {
    if (!seen.has(u.username)) {
      seen.add(u.username);
      unique.push(u);
    }
  }
  return unique;
}

/**
 * Create a new user (reseller)
 */
export function createUser(username: string, pass: string, role: 'super_admin' | 'reseller', displayName: string): boolean {
  const db = getDb();
  try {
    const id = 'user-id-' + Math.random().toString(36).substring(2, 11);
    const insert = db.prepare(`
      INSERT INTO users (id, username, password, role, displayName)
      VALUES (?, ?, ?, ?, ?)
    `);
    insert.run(id, username.trim().toLowerCase(), pass, role, displayName);
    return true;
  } catch (error) {
    console.error('Error creating user:', error);
    return false;
  }
}

/**
 * Fetch all provisioning logs, optionally filtered by reseller username.
 */
export async function getLogs(createdBy?: string): Promise<ProvisioningLog[]> {
  const db = getDb();
  try {
    if (createdBy) {
      return db.prepare('SELECT * FROM provisioning_logs WHERE createdBy = ?').all(createdBy) as ProvisioningLog[];
    }
    return db.prepare('SELECT * FROM provisioning_logs').all() as ProvisioningLog[];
  } catch (error) {
    console.error('Error reading SQLite DB:', error);
    return [];
  }
}

/**
 * Get the latest status logs for each unique account (domain/username partition).
 * Prevents retried successful accounts from showing as failed.
 */
export async function getLatestLogs(createdBy?: string): Promise<ProvisioningLog[]> {
  const db = getDb();
  try {
    const query = `
      SELECT * FROM provisioning_logs WHERE id IN (
        SELECT id FROM (
          SELECT id, ROW_NUMBER() OVER (
            PARTITION BY CASE WHEN username IS NOT NULL AND username != '' THEN username ELSE (CASE WHEN domain IS NOT NULL AND domain != '' AND domain != '.' THEN domain ELSE "to" END) END 
            ORDER BY createdAt DESC
          ) as rn
          FROM provisioning_logs
          WHERE (? IS NULL OR createdBy = ?)
        ) WHERE rn = 1
      )
    `;
    const rows = db.prepare(query).all(createdBy || null, createdBy || null) as ProvisioningLog[];
    return rows;
  } catch (error) {
    console.error('Error fetching latest log statuses:', error);
    return [];
  }
}

/**
 * Save a new log entry.
 * Generates an ID, sets createdAt, and inserts into SQLite.
 */
export async function saveLog(logData: any, createdBy: string = 'system'): Promise<string> {
  const db = getDb();
  const id = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const createdAt = new Date().toISOString();
  
  try {
    const insert = db.prepare(`
      INSERT INTO provisioning_logs (
        id, _id, createdAt, "to", clientName, panelUrl, username, password,
        serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName, createdBy, batchId
      ) VALUES (
        @id, @_id, @createdAt, @to, @clientName, @panelUrl, @username, @password,
        @serverIp, @yourWebsite, @domain, @phone, @spanelStatus, @spanelError, @emailStatus, @mangoName, @createdBy, @batchId
      )
    `);
    
    insert.run({
      id,
      _id: id,
      createdAt,
      to: logData.to || '',
      clientName: logData.clientName || '',
      panelUrl: logData.panelUrl || '',
      username: logData.username || '',
      password: logData.password || '',
      serverIp: logData.serverIp || '',
      yourWebsite: logData.yourWebsite || '',
      domain: logData.domain || '',
      phone: logData.phone ? String(logData.phone) : '',
      spanelStatus: logData.spanelStatus || '',
      spanelError: logData.spanelError || '',
      emailStatus: logData.emailStatus || '',
      mangoName: logData.mangoName || '',
      createdBy: createdBy,
      batchId: logData.batchId || null
    });

    return id;
  } catch (error) {
    console.error('Error writing to SQLite DB:', error);
    throw error;
  }
}

/**
 * Delete provisioning logs by IDs.
 */
export async function deleteLogs(ids: string[]): Promise<boolean> {
  const db = getDb();
  try {
    const deleteStmt = db.prepare('DELETE FROM provisioning_logs WHERE id = ?');
    const deleteMany = db.transaction((idsToDelete: string[]) => {
      for (const id of idsToDelete) {
        deleteStmt.run(id);
      }
    });
    deleteMany(ids);
    return true;
  } catch (error) {
    console.error('Error deleting logs:', error);
    return false;
  }
}

/**
 * Update email status for a provisioning log.
 */
export function updateEmailStatus(id: string, emailStatus: string): boolean {
  const db = getDb();
  try {
    const stmt = db.prepare('UPDATE provisioning_logs SET emailStatus = ? WHERE id = ?');
    const info = stmt.run(emailStatus, id);
    return info.changes > 0;
  } catch (error) {
    console.error('Error updating email status:', error);
    return false;
  }
}

/**
 * Update domain and website for a provisioning log.
 */
export function updateAccountDomain(id: string, domain: string): boolean {
  const db = getDb();
  try {
    const stmt = db.prepare('UPDATE provisioning_logs SET domain = ?, yourWebsite = ? WHERE id = ?');
    const info = stmt.run(domain, domain, id);
    return info.changes > 0;
  } catch (error) {
    console.error('Error updating account domain:', error);
    return false;
  }
}

/**
 * Update WordPress installed status for a provisioning log.
 */
export function updateWpInstalled(id: string, wpInstalled: boolean): boolean {
  const db = getDb();
  try {
    const stmt = db.prepare('UPDATE provisioning_logs SET wpInstalled = ? WHERE id = ?');
    const info = stmt.run(wpInstalled ? 1 : 0, id);
    return info.changes > 0;
  } catch (error) {
    console.error('Error updating wpInstalled status:', error);
    return false;
  }
}


