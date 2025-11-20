const axios = require('axios');

const services = {
  frontend: 'http://localhost:3000',
  backend: 'http://localhost:8080',
  analytics: 'http://localhost:3001',
  auth: 'http://localhost:3003',
  gateway: 'http://localhost:3004'
};

async function testService(name, url, endpoint = '/health') {
  try {
    const response = await axios.get(`${url}${endpoint}`, { timeout: 5000 });
    console.log(`✅ ${name}: ${response.status} - ${response.data.status || 'OK'}`);
    return true;
  } catch (error) {
    console.log(`❌ ${name}: ${error.message}`);
    return false;
  }
}

async function testAuthentication() {
  try {
    console.log('\n🔐 Testing Authentication Flow...');
    
    // Test login
    const loginResponse = await axios.post(`${services.auth}/auth/login`, {
      email: 'admin@edustream.com',
      password: 'password'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful - Token received');
    
    // Test token verification
    const verifyResponse = await axios.post(`${services.auth}/auth/verify`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Token verification successful');
    return token;
  } catch (error) {
    console.log('❌ Authentication failed:', error.message);
    return null;
  }
}

async function testAPIGateway(token) {
  try {
    console.log('\n🌐 Testing API Gateway...');
    
    if (!token) {
      console.log('❌ No token available for gateway testing');
      return false;
    }
    
    const response = await axios.get(`${services.gateway}/api/v1/courses`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ API Gateway routing successful');
    return true;
  } catch (error) {
    console.log('❌ API Gateway failed:', error.message);
    return false;
  }
}

async function runProductionTests() {
  console.log('🚀 EduStream Production Readiness Test\n');
  
  let allPassed = true;
  
  // Test basic services
  console.log('📊 Testing Core Services...');
  for (const [name, url] of Object.entries(services)) {
    if (name === 'frontend') {
      // Frontend doesn't have /health endpoint
      const result = await testService(name, url, '');
      allPassed = allPassed && result;
    } else {
      const result = await testService(name, url);
      allPassed = allPassed && result;
    }
  }
  
  // Test authentication flow
  const token = await testAuthentication();
  allPassed = allPassed && (token !== null);
  
  // Test API Gateway
  const gatewayResult = await testAPIGateway(token);
  allPassed = allPassed && gatewayResult;
  
  // Test database connectivity
  console.log('\n💾 Testing Database Connectivity...');
  try {
    const coursesResponse = await axios.get(`${services.backend}/api/courses`);
    console.log(`✅ Database: ${coursesResponse.data.length} courses loaded`);
  } catch (error) {
    console.log('❌ Database connectivity failed');
    allPassed = false;
  }
  
  // Test analytics
  console.log('\n📈 Testing Analytics...');
  try {
    const analyticsResponse = await axios.get(`${services.analytics}/reports/user-engagement`);
    console.log('✅ Analytics: Reports generating successfully');
  } catch (error) {
    console.log('❌ Analytics failed');
    allPassed = false;
  }
  
  // Final result
  console.log('\n' + '='.repeat(50));
  if (allPassed) {
    console.log('🎉 ALL TESTS PASSED - PRODUCTION READY!');
    console.log('✅ Ready for Phase 2: Security Scanning');
  } else {
    console.log('❌ TESTS FAILED - FIX ISSUES BEFORE PROCEEDING');
  }
  console.log('='.repeat(50));
  
  return allPassed;
}

// Run tests
runProductionTests().catch(console.error);