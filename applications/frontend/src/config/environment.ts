export const config = {
  API_BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
  ANALYTICS_URL: process.env.REACT_APP_ANALYTICS_URL || 'http://localhost:3001',
  ENVIRONMENT: process.env.NODE_ENV || 'development',
  VERSION: process.env.REACT_APP_VERSION || '1.0.0',
  REGION: process.env.REACT_APP_REGION || 'us-east-1'
};

export const isProduction = () => config.ENVIRONMENT === 'production';