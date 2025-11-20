const express = require('express');
const path = require('path');

// Mock database
const courses = [
  { id: 1, title: 'Introduction to Cloud Computing', description: 'Learn basics of cloud computing', region: 'us-east-1' },
  { id: 2, title: 'Advanced Kubernetes', description: 'Master Kubernetes orchestration', region: 'us-east-1' },
  { id: 3, title: 'AWS Solutions Architecture', description: 'Design scalable AWS solutions', region: 'me-south-1' }
];

const events = [];

// Backend API (Port 8080)
const backend = express();
backend.use(express.json());
backend.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

backend.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'backend', database: 'connected' });
});

backend.get('/api/courses', (req, res) => {
  res.json(courses);
});

backend.get('/api/courses/:id', (req, res) => {
  const course = courses.find(c => c.id == req.params.id);
  if (course) {
    res.json(course);
  } else {
    res.status(404).json({ error: 'Course not found' });
  }
});

backend.get('/api/region', (req, res) => {
  res.json({ region: 'us-east-1', aws_region: 'us-east-1' });
});

// Analytics API (Port 3001)
const analytics = express();
analytics.use(express.json());

analytics.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'analytics', database: 'connected' });
});

analytics.post('/track', (req, res) => {
  const { userId, courseId, eventType, region, metadata } = req.body;
  events.push({ userId, courseId, eventType, region, metadata, timestamp: new Date() });
  res.json({ success: true, message: 'Event tracked' });
});

analytics.get('/reports/user-engagement', (req, res) => {
  const report = {
    total_events: events.length,
    unique_users: [...new Set(events.map(e => e.userId))].length,
    events_by_type: events.reduce((acc, e) => {
      acc[e.eventType] = (acc[e.eventType] || 0) + 1;
      return acc;
    }, {})
  };
  res.json({ data: report });
});

// Start servers
backend.listen(8080, () => {
  console.log('✅ Backend API running on http://localhost:8080');
  console.log('   - Health: http://localhost:8080/health');
  console.log('   - Courses: http://localhost:8080/api/courses');
});

analytics.listen(3001, () => {
  console.log('✅ Analytics API running on http://localhost:3001');
  console.log('   - Health: http://localhost:3001/health');
  console.log('   - Track: POST http://localhost:3001/track');
});

console.log('\n🚀 EduStream Applications Started Successfully!');
console.log('\nTest Commands:');
console.log('curl http://localhost:8080/health');
console.log('curl http://localhost:8080/api/courses');
console.log('curl http://localhost:3001/health');
console.log('\nPress Ctrl+C to stop all services');