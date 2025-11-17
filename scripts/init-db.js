const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(process.cwd(), 'campaigns.db');

// Remove existing database
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('Removed existing database');
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Create table
db.exec(`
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
`);

db.exec('CREATE INDEX IF NOT EXISTS idx_channel ON campaigns(channel)');
db.exec('CREATE INDEX IF NOT EXISTS idx_status ON campaigns(status)');
db.exec('CREATE INDEX IF NOT EXISTS idx_dates ON campaigns(start_date, end_date)');

console.log('Database initialized successfully');

// Generate sample data
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function getDateString(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

const channels = [
  'paid-search-google',
  'paid-search-bing',
  'content-syndication',
  'webinar',
  'paid-social-linkedin',
  'paid-social-meta',
  'email'
];

const campaignNames = {
  'paid-search-google': ['Q4 Product Launch', 'Brand Awareness Campaign', 'Lead Gen - Enterprise', 'Retargeting - High Intent'],
  'paid-search-bing': ['SMB Acquisition', 'Competitive Conquest', 'Industry Keywords Q4'],
  'content-syndication': ['Whitepaper Distribution', 'eBook - Digital Transformation', 'Case Study Promotion'],
  'webinar': ['Product Demo Series', 'Industry Trends Webinar', 'Customer Success Stories'],
  'paid-social-linkedin': ['C-Suite Targeting', 'IT Decision Makers', 'Marketing Directors Campaign'],
  'paid-social-meta': ['Brand Awareness', 'Retargeting Campaign', 'Lead Magnet Promotion'],
  'email': ['Newsletter Q4', 'Product Updates', 'Nurture Campaign - Trial Users', 'Re-engagement Campaign']
};

const stmt = db.prepare(`
  INSERT INTO campaigns (id, name, channel, start_date, end_date, status, budget, metrics, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let campaignCount = 0;

channels.forEach((channel, channelIdx) => {
  const names = campaignNames[channel];
  names.forEach((name, nameIdx) => {
    const id = `campaign-${channelIdx}-${nameIdx}`;
    const startDaysAgo = randomInt(30, 120);
    const endDaysAgo = randomInt(0, startDaysAgo - 7);
    const startDate = getDateString(startDaysAgo);
    const endDate = getDateString(endDaysAgo);
    const status = endDaysAgo === 0 ? 'active' : 'completed';
    const budget = randomInt(5000, 50000);

    let metrics = {};
    const baseMetrics = {
      impressions: randomInt(10000, 500000),
      clicks: randomInt(500, 25000),
      spend: randomInt(budget * 0.5, budget * 0.95),
      conversions: randomInt(50, 1000),
      leads: randomInt(100, 2000)
    };

    switch (channel) {
      case 'paid-search-google':
      case 'paid-search-bing':
        metrics = {
          ...baseMetrics,
          ctr: randomFloat(1, 8),
          cpc: randomFloat(2, 15),
          cpl: randomFloat(20, 150),
          qualityScore: randomFloat(6, 10),
          avgPosition: randomFloat(1, 4),
          searchImpressionShare: randomFloat(30, 85)
        };
        break;

      case 'content-syndication':
        metrics = {
          ...baseMetrics,
          downloads: randomInt(200, 3000),
          assetViews: randomInt(500, 5000),
          engagementRate: randomFloat(15, 45),
          cpa: randomFloat(50, 200),
          mqls: randomInt(50, 800)
        };
        break;

      case 'webinar':
        metrics = {
          ...baseMetrics,
          registrations: randomInt(300, 2000),
          attendees: randomInt(100, 800),
          attendanceRate: randomFloat(30, 60),
          avgWatchTime: randomInt(25, 55),
          engagementScore: randomFloat(60, 95),
          noShows: randomInt(50, 500)
        };
        break;

      case 'paid-social-linkedin':
      case 'paid-social-meta':
        metrics = {
          ...baseMetrics,
          reach: randomInt(50000, 800000),
          engagement: randomInt(2000, 50000),
          engagementRate: randomFloat(2, 12),
          shares: randomInt(50, 1000),
          comments: randomInt(20, 500),
          videoViews: randomInt(5000, 100000),
          cpe: randomFloat(0.5, 5)
        };
        break;

      case 'email':
        metrics = {
          ...baseMetrics,
          sent: randomInt(10000, 100000),
          delivered: randomInt(9000, 95000),
          opens: randomInt(2000, 30000),
          openRate: randomFloat(15, 35),
          clickRate: randomFloat(2, 8),
          bounceRate: randomFloat(1, 5),
          unsubscribes: randomInt(10, 200)
        };
        break;
    }

    const now = new Date().toISOString();

    stmt.run(
      id,
      name,
      channel,
      startDate,
      endDate,
      status,
      budget,
      JSON.stringify(metrics),
      now,
      now
    );

    campaignCount++;
  });
});

console.log(`Created ${campaignCount} sample campaigns`);

db.close();
console.log('Database setup complete!');
