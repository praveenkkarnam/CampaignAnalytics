import Database from 'better-sqlite3';
import path from 'path';
import { Campaign, ChannelType } from '@/types/campaign';

const dbPath = path.join(process.cwd(), 'campaigns.db');
let db: Database.Database | null = null;

export function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeDatabase();
  }
  return db;
}

function initializeDatabase() {
  if (!db) return;

  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      channel TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL,
      budget REAL NOT NULL,
      metrics TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `;

  db.exec(createTableSQL);

  // Create indexes for better query performance
  db.exec('CREATE INDEX IF NOT EXISTS idx_channel ON campaigns(channel)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_status ON campaigns(status)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_dates ON campaigns(start_date, end_date)');
}

export function getAllCampaigns(): Campaign[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT * FROM campaigns
    ORDER BY created_at DESC
  `);

  const rows = stmt.all() as any[];
  return rows.map(rowToCampaign);
}

export function getCampaignById(id: string): Campaign | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM campaigns WHERE id = ?');
  const row = stmt.get(id) as any;

  return row ? rowToCampaign(row) : null;
}

export function getCampaignsByChannel(channel: ChannelType): Campaign[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM campaigns WHERE channel = ? ORDER BY created_at DESC');
  const rows = stmt.all(channel) as any[];

  return rows.map(rowToCampaign);
}

export function getCampaignsByDateRange(startDate: string, endDate: string): Campaign[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT * FROM campaigns
    WHERE start_date >= ? AND end_date <= ?
    ORDER BY created_at DESC
  `);
  const rows = stmt.all(startDate, endDate) as any[];

  return rows.map(rowToCampaign);
}

export function createCampaign(campaign: Campaign): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO campaigns (id, name, channel, start_date, end_date, status, budget, metrics, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    campaign.id,
    campaign.name,
    campaign.channel,
    campaign.startDate,
    campaign.endDate,
    campaign.status,
    campaign.budget,
    JSON.stringify(campaign.metrics),
    campaign.createdAt,
    campaign.updatedAt
  );
}

export function updateCampaign(campaign: Campaign): void {
  const db = getDb();
  const stmt = db.prepare(`
    UPDATE campaigns
    SET name = ?, channel = ?, start_date = ?, end_date = ?, status = ?,
        budget = ?, metrics = ?, updated_at = ?
    WHERE id = ?
  `);

  stmt.run(
    campaign.name,
    campaign.channel,
    campaign.startDate,
    campaign.endDate,
    campaign.status,
    campaign.budget,
    JSON.stringify(campaign.metrics),
    campaign.updatedAt,
    campaign.id
  );
}

export function deleteCampaign(id: string): void {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM campaigns WHERE id = ?');
  stmt.run(id);
}

export function searchCampaigns(filters: {
  channels?: ChannelType[];
  status?: string[];
  search?: string;
  startDate?: string;
  endDate?: string;
}): Campaign[] {
  const db = getDb();
  let sql = 'SELECT * FROM campaigns WHERE 1=1';
  const params: any[] = [];

  if (filters.channels && filters.channels.length > 0) {
    sql += ` AND channel IN (${filters.channels.map(() => '?').join(',')})`;
    params.push(...filters.channels);
  }

  if (filters.status && filters.status.length > 0) {
    sql += ` AND status IN (${filters.status.map(() => '?').join(',')})`;
    params.push(...filters.status);
  }

  if (filters.search) {
    sql += ' AND name LIKE ?';
    params.push(`%${filters.search}%`);
  }

  if (filters.startDate) {
    sql += ' AND start_date >= ?';
    params.push(filters.startDate);
  }

  if (filters.endDate) {
    sql += ' AND end_date <= ?';
    params.push(filters.endDate);
  }

  sql += ' ORDER BY created_at DESC';

  const stmt = db.prepare(sql);
  const rows = stmt.all(...params) as any[];

  return rows.map(rowToCampaign);
}

function rowToCampaign(row: any): Campaign {
  return {
    id: row.id,
    name: row.name,
    channel: row.channel,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    budget: row.budget,
    metrics: JSON.parse(row.metrics),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
