const axios = require('axios');

async function testAdminLogin() {
  try {
    console.log('Testing admin login...');
    console.log('URL: http://localhost:5000/api/admin/login');
    console.log('Email: admin@eduswap.com');
    console.log('Password: admin123456\n');

    const response = await axios.post('http://localhost:5000/api/admin/login', {
      email: 'admin@eduswap.com',
      password: 'admin123456'
    });

    console.log('✅ Login successful!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ Login failed!');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testAdminLogin();
