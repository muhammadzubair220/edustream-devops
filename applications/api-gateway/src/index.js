const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const axios = require('axios');
const promClient = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Metrics
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const requestCounter = new promClient.Counter({
  name: 'gateway_requests_total',
  help: 'Total requests through gateway',
  labelNames: ['method', 'route', 'status']
});
register.registerMetric(requestCounter);

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: { error: 'Too many requests' }
});

app.use(globalLimiter);

// Service URLs
const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3003',
  backend: process.env.BACKEND_SERVICE_URL || 'http://localhost:8080',
  analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3001'
};

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  const token = req.headers.authorization;
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const response = await axios.post(`${services.auth}/auth/verify`, {}, {
      headers: { Authorization: token }
    });
    
    req.user = response.data.user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Proxy configurations
const authProxy = createProxyMiddleware({
  target: services.auth,
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/auth' }
});

const backendProxy = createProxyMiddleware({
  target: services.backend,
  changeOrigin: true,
  pathRewrite: { '^/api/v1': '/api' }
});

const analyticsProxy = createProxyMiddleware({
  target: services.analytics,
  changeOrigin: true,
  pathRewrite: { '^/api/analytics': '' }
});

// Routes
app.use('/api/auth', authProxy);
app.use('/api/v1/courses', authenticateToken, backendProxy);
app.use('/api/analytics', authenticateToken, analyticsProxy);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    services: services,
    timestamp: new Date().toISOString()
  });
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    requestCounter.inc({
      method: req.method,
      route: req.route?.path || req.path,
      status: res.statusCode
    });
    
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
});

app.listen(PORT, () => {
  console.log(`🌐 API Gateway running on port ${PORT}`);
  console.log(`   - Auth: /api/auth/*`);
  console.log(`   - Backend: /api/v1/*`);
  console.log(`   - Analytics: /api/analytics/*`);
});