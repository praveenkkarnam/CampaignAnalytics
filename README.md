# Campaign Analytics - B2B Marketing Intelligence Platform

A comprehensive web application for analyzing and measuring B2B marketing campaign performance across multiple channels. Features an AI-powered conversational interface for natural language queries about campaign data.

![Campaign Analytics](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## Features

### 🤖 AI-Powered Conversational Interface
- Natural language queries about campaign performance
- Powered by Claude AI (Anthropic)
- Context-aware responses with specific metrics and insights
- Ask questions like:
  - "Which channels are performing best?"
  - "What's my average cost per lead?"
  - "Compare LinkedIn ads to Google Ads performance"

### 📊 Multi-Channel Campaign Tracking
Support for major B2B marketing channels:
- **Paid Search**: Google Ads, Bing Ads
- **Content Syndication**: Whitepaper distribution, eBook campaigns
- **Webinars**: Registrations, attendance, engagement tracking
- **Paid Social**: LinkedIn Ads, Meta Ads
- **Email Marketing**: Newsletter, nurture campaigns

### 📈 Comprehensive Analytics
- Executive dashboard with key metrics
- Channel performance comparison
- Cost per lead (CPL) analysis
- Conversion rate tracking
- Spend distribution visualization
- Top performing campaigns

### 📉 Data Visualization
Multiple chart types for insights:
- Bar charts for channel comparison
- Line charts for trend analysis
- Doughnut charts for spend distribution
- Dual-axis charts for CPL vs conversion rates

### 📤 Export Capabilities
- **PDF Export**: Comprehensive reports with all metrics
- **PowerPoint Export**: Professional presentation-ready slides
- Download visualizations and insights for stakeholder reports

### 🎨 Modern, Responsive UI
- Clean, professional design
- Mobile-responsive layout
- Real-time data updates
- Interactive charts and tables

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn/UI** - Beautiful, accessible components
- **Chart.js & React-Chartjs-2** - Data visualization

### Backend
- **Next.js API Routes** - Serverless functions
- **Better-SQLite3** - Fast, embedded database
- **Anthropic Claude API** - AI conversational interface

### Export & Analytics
- **jsPDF** - PDF generation
- **PptxGenJS** - PowerPoint generation
- Custom analytics engine

## Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- Anthropic API key (for AI chat features)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/CampaignAnalytics.git
cd CampaignAnalytics
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your_api_key_here
```

4. **Initialize the database with sample data**
```bash
npm run db:init
```

This will create a SQLite database with sample campaign data across all channels.

5. **Run the development server**
```bash
npm run dev
```

6. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Dashboard View
The main dashboard displays:
- **Key Metrics**: Total spend, leads, average CPL, conversion rates
- **Channel Performance Charts**: Visual comparison across channels
- **Campaign Table**: Detailed view of all campaigns
- **Export Options**: Download PDF or PowerPoint reports

### AI Assistant
Click the "AI Assistant" tab to:
1. Ask questions about your campaign performance
2. Get AI-generated insights and recommendations
3. Compare channels and campaigns
4. Receive data-driven suggestions for optimization

Example queries:
```
"What are my top 5 performing campaigns?"
"Which channel has the best CPL?"
"How much did I spend on LinkedIn ads?"
"Compare webinar performance to content syndication"
```

### Exporting Reports
1. View your dashboard with current data
2. Click "Export PDF" or "Export PPT" buttons
3. Reports include:
   - Executive summary
   - Channel performance breakdown
   - Top performing campaigns
   - Key metrics and trends

## Project Structure

```
CampaignAnalytics/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── campaigns/           # Campaign CRUD endpoints
│   │   ├── analytics/           # Analytics endpoints
│   │   └── chat/                # AI chat endpoint
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main dashboard page
├── components/                   # React components
│   ├── ui/                      # Base UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── badge.tsx
│   ├── charts/                  # Chart components
│   │   ├── ChannelPerformanceChart.tsx
│   │   ├── CPLComparisonChart.tsx
│   │   └── SpendDistributionChart.tsx
│   ├── ChatInterface.tsx        # AI chat component
│   ├── CampaignTable.tsx        # Campaign data table
│   ├── MetricCard.tsx           # Metric display card
│   └── ExportButtons.tsx        # Export functionality
├── lib/                         # Utilities and libraries
│   ├── db.ts                    # Database operations
│   ├── analytics.ts             # Analytics calculations
│   ├── ai-agent.ts              # AI/Claude integration
│   ├── export.ts                # PDF/PPT export logic
│   └── utils.ts                 # Helper functions
├── types/                       # TypeScript type definitions
│   └── campaign.ts              # Campaign types
├── scripts/                     # Utility scripts
│   └── init-db.js              # Database initialization
└── campaigns.db                 # SQLite database (generated)
```

## Channel-Specific Metrics

### Paid Search (Google, Bing)
- Impressions, Clicks, CTR
- CPC (Cost Per Click)
- CPL (Cost Per Lead)
- Quality Score
- Average Position
- Search Impression Share

### Content Syndication
- Downloads
- Asset Views
- Engagement Rate
- MQLs (Marketing Qualified Leads)
- CPA (Cost Per Acquisition)

### Webinars
- Registrations
- Attendees & Attendance Rate
- No-Shows
- Average Watch Time
- Engagement Score

### Paid Social (LinkedIn, Meta)
- Reach & Impressions
- Engagement & Engagement Rate
- Shares & Comments
- Video Views
- CPE (Cost Per Engagement)

### Email Marketing
- Sent, Delivered
- Opens & Open Rate
- Clicks & Click Rate
- Bounce Rate
- Unsubscribes

## API Endpoints

### Campaigns
- `GET /api/campaigns` - List all campaigns (supports filtering)
- `GET /api/campaigns/[id]` - Get campaign by ID
- `POST /api/campaigns` - Create new campaign
- `PUT /api/campaigns/[id]` - Update campaign
- `DELETE /api/campaigns/[id]` - Delete campaign

### Analytics
- `GET /api/analytics/summary` - Get overall summary statistics

### AI Chat
- `POST /api/chat` - Send query to AI assistant
  - Body: `{ query: string, history?: ChatMessage[], filters?: CampaignFilters }`

## Development

### Adding New Channels
1. Update `ChannelType` in `types/campaign.ts`
2. Create channel-specific metrics interface
3. Add display name in `lib/analytics.ts`
4. Update sample data in `scripts/init-db.js`

### Customizing Charts
Chart components are in `components/charts/`. Each uses Chart.js with React wrappers. Customize:
- Colors in chart configuration
- Chart types (Bar, Line, Doughnut, Pie, etc.)
- Tooltips and legends
- Axes and scales

### Database Schema
SQLite database with single `campaigns` table:
- Easily upgradeable to PostgreSQL/MySQL
- Add indexes for performance
- Schema defined in `lib/db.ts`

## Environment Variables

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...    # Your Anthropic API key

# Optional (for production)
NODE_ENV=production
DATABASE_URL=                    # If using external DB
```

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker
```bash
# Build
docker build -t campaign-analytics .

# Run
docker run -p 3000:3000 -e ANTHROPIC_API_KEY=your_key campaign-analytics
```

### Traditional Hosting
```bash
npm run build
npm start
```

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Email: support@example.com

## Roadmap

- [ ] Advanced filtering and date range selection
- [ ] Real-time data sync
- [ ] Multi-user support with authentication
- [ ] Custom dashboard layouts
- [ ] Integration with marketing platforms (Google Ads API, LinkedIn API)
- [ ] Automated insights and anomaly detection
- [ ] Budget forecasting and recommendations
- [ ] A/B test analysis
- [ ] Attribution modeling

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- AI powered by [Anthropic Claude](https://www.anthropic.com/)
- UI components from [Shadcn/UI](https://ui.shadcn.com/)
- Charts by [Chart.js](https://www.chartjs.org/)

---

Made with ❤️ for B2B marketers
