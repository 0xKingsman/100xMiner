exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { code } = JSON.parse(event.body);
    
    // Temporary hardcoded codes while debugging
    const codes = {
      'KINGSMAN': 50,
      'SAAD50': 50,
      'VIP20': 20,
      'EARLY25': 25
    };
    
    const discount = codes[code.toUpperCase()] || 0;
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        valid: discount > 0,
        discount: discount
      })
    };
    
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};