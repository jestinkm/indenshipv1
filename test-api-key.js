const axios = require('axios');
require('dotenv').config();

const testApiKey = async () => {
  try {
    console.log('🔑 Testing Brevo API Key...');
    console.log(`📧 API Key: ${process.env.BREVO_API_KEY ? 'Present' : 'Missing'}`);
    
    const response = await axios.get('https://api.brevo.com/v3/account', {
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ API Key is VALID!');
    console.log('📊 Account Info:', response.data);
    
  } catch (error) {
    console.log('❌ API Key is INVALID!');
    console.log(`🚨 Status: ${error.response?.status}`);
    console.log(`📝 Error: ${error.response?.data?.message || error.message}`);
    
    if (error.response?.status === 401) {
      console.log('\n🔧 SOLUTIONS:');
      console.log('1. Check API key is correct (no extra spaces)');
      console.log('2. Verify IP is authorized in Brevo Security settings');
      console.log('3. Ensure API key is active and not expired');
      console.log('4. Check SMTP/API permissions are enabled');
    }
  }
};

testApiKey();
