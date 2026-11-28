const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function testAuth() {
  try {
    console.log('🔵 Testing Authentication Flow...\n');

    // 1. Register a new user
    console.log('1️⃣ Registering new user...');
    const registerData = {
      name: 'Demo User',
      email: 'demo@eduswap.com',
      password: 'demo123456',
    };

    try {
      const registerRes = await axios.post(`${API_URL}/api/auth/register`, registerData);
      console.log('✅ Registration successful!');
      console.log('User:', registerRes.data.user.name, '|', registerRes.data.user.email);
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.message?.includes('already exists')) {
        console.log('⚠️  User already exists, proceeding to login...');
      } else {
        throw err;
      }
    }

    // 2. Login
    console.log('\n2️⃣ Logging in...');
    const loginData = {
      email: 'demo@eduswap.com',
      password: 'demo123456',
    };

    const loginRes = await axios.post(`${API_URL}/api/auth/login`, loginData);
    console.log('✅ Login successful!');
    console.log('Token received:', loginRes.data.accessToken ? '✓' : '✗');
    console.log('User:', loginRes.data.user.name);

    // 3. Test authenticated request
    console.log('\n3️⃣ Testing authenticated request...');
    const token = loginRes.data.accessToken;
    
    const profileRes = await axios.get(`${API_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log('✅ Authenticated request successful!');
    console.log('Profile:', profileRes.data.name, '|', profileRes.data.email);

    console.log('\n🎉 All tests passed!');
    console.log('\n📋 Use these credentials to login:');
    console.log('   Email: demo@eduswap.com');
    console.log('   Password: demo123456');

  } catch (error) {
    console.error('\n❌ Test failed:');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message || error.message);
    console.error('Full error:', error.response?.data);
  }
}

testAuth();
