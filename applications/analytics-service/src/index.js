const express = require('express');
const { createClient } = require('@clickhouse/client');
const promClient = require('prom-client');

const app = express();
app.use(express.json());

const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const clickhouse = createClient({
  host: process.env.CLICKHOUSE_HOST || 'http://clickhouse:8123',
  username: process.env.CLICKHOUSE_USER || 'default',
  password: process.env.CLICKHOUSE_PASSWORD || ''
});

const analyticsCounter = new promClient.Counter({
  name: 'analytics_events_total',
  help: 'Total number of analytics events processed',
  labelNames: ['event_type', 'region']
});
register.registerMetric(analyticsCounter);

app.post('/track', async (req, res) => {
  try {
    const { userId, courseId, eventType, region, metadata } = req.body;

    await clickhouse.insert({
      table: 'user_events',
      values: [{
        user_id: userId,
        course_id: courseId,
        event_type: eventType,
        region: region,
        metadata: JSON.stringify(metadata),
        timestamp: new Date()
      }],
      format: 'JSONEachRow'
    });

    analyticsCounter.inc({ event_type: eventType, region: region });
    res.json({ success: true, message: 'Event tracked' });
  } catch (error) {
    console.error('Error tracking event:', error);
    res.status(500).json({ error: 'Failed to track event' });
  }
});

app.get('/reports/user-engagement', async (req, res) => {
  try {
    const { startDate, endDate, region } = req.query;

    const query = `
      SELECT 
        toDate(timestamp) as date,
        count(DISTINCT user_id) as active_users,
        count(*) as total_events
      FROM user_events
      WHERE timestamp BETWEEN '${startDate}' AND '${endDate}'
        ${region ? `AND region = '${region}'` : ''}
      GROUP BY date
      ORDER BY date DESC
    `;

    const resultSet = await clickhouse.query({ query, format: 'JSONEachRow' });
    const data = await resultSet.json();
    res.json({ data });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'analytics' });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Analytics service running on port ${PORT}`);
});
