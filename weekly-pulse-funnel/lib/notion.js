import { Client } from '@notionhq/client';

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const DATABASE_ID = process.env.NOTION_DATABASE_ID;

// Map metric names to funnel stages
const STAGE_MAP = {
  'LinkedIn Impressions': 'Awareness',
  'Website Traffic': 'Awareness',
  'No. outbound messages sent': 'Outreach',
  'No. of activated partnerships': 'Outreach',
  'Form Submissions (new contacts only)': 'Engagement',
  'Meetings Booked': 'Engagement',
  'New Deals Opened': 'Pipeline',
  'No. of Sales Qualified Leads in pipeline': 'Pipeline',
  'Deals Progressed to new stage': 'Pipeline',
  'No. of deals in Free Trial': 'Trial',
  'No. of new paying HP customers': 'Close',
  'Weekly Active Usage': 'Expand',
  'DAU': 'Expand',
};

// Stage order for display
const STAGE_ORDER = ['Awareness', 'Outreach', 'Engagement', 'Pipeline', 'Trial', 'Close', 'Expand'];

export async function getWeeklyPulseData() {
  try {
    const response = await notion.databases.query({
      database_id: DATABASE_ID,
    });

    const metrics = response.results.map((page) => {
      const props = page.properties;
      
      // Extract values from Notion properties
      const metricName = props.Metric?.title?.[0]?.plain_text || '';
      const target = props.Target?.number || 0;
      const thisWeek = props['This Week']?.number ?? null;
      const avg = props['Latest 4-week avg']?.number || 0;
      const direction = props.Direction?.select?.name || 'Higher is better';
      const owner = props.Owner?.rich_text?.[0]?.plain_text || '';
      const notes = props.Notes?.rich_text?.[0]?.plain_text || '';
      const trend = props.Trend?.select?.name || '';
      const onTrack = props['On track?']?.select?.name || '';
      
      // Get last 4 weeks of historical data for sparkline
      const history = [];
      ['9th Jan', '16th Jan', '23rd Jan', '30th Jan'].forEach(col => {
        const val = props[col]?.number;
        if (val !== undefined && val !== null) {
          history.push(val);
        }
      });
      
      return {
        metric: metricName.trim(),
        target,
        thisWeek,
        avg,
        direction,
        owner,
        notes,
        trend,
        onTrack,
        history,
        stage: STAGE_MAP[metricName.trim()] || null,
      };
    });

    // Filter to only metrics we care about and group by stage
    const grouped = {};
    STAGE_ORDER.forEach(stage => {
      grouped[stage] = [];
    });

    metrics.forEach((m) => {
      if (m.stage && m.thisWeek !== null) {
        grouped[m.stage].push({
          label: m.metric,
          thisWeek: m.thisWeek,
          target: m.target,
          avg: m.avg,
          direction: m.direction,
          owner: m.owner,
          notes: m.notes,
          trend: m.trend,
          onTrack: m.onTrack,
          history: m.history,
        });
      }
    });

    // Convert to array format
    return STAGE_ORDER.map(stage => ({
      name: stage,
      metrics: grouped[stage],
    })).filter(s => s.metrics.length > 0);

  } catch (error) {
    console.error('Error fetching from Notion:', error);
    throw error;
  }
}
