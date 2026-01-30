# Weekly Pulse Funnel

Sales funnel visualization pulling live data from Notion.

## Setup

### 1. Create Notion Integration

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Name it "Weekly Pulse Funnel"
4. Copy the "Internal Integration Secret"

### 2. Share Database with Integration

1. Open your Weekly Pulse database in Notion
2. Click ••• (top right) → "Connections" → Add your integration
3. Copy the database ID from the URL:
   ```
   https://notion.so/myworkspace/2e91b231bc238023877dcd268292e282?v=...
                                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
   ```

### 3. Local Development

```bash
# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Edit .env.local with your keys

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Deploy to Vercel

1. Push to GitHub
2. Import repo in [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `NOTION_API_KEY`
   - `NOTION_DATABASE_ID`
4. Deploy

## Notion Database Requirements

Your database needs these columns:
- **Metric** (Title) - metric name
- **Target** (Number) - weekly target
- **This Week** (Number) - current week's value
- **Latest 4-week avg** (Number) - rolling average
- **Direction** (Select) - "Higher is better" or "Lower is better"

## Updating Data

Just update the "This Week" column in Notion before your meeting. The dashboard auto-refreshes on page load.
