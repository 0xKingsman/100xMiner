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
    const orderData = JSON.parse(event.body);
    
    const SHEET_ID = process.env.GOOGLE_SHEET_ID;
    const API_KEY = process.env.GOOGLE_API_KEY;
    const SHEET_NAME = 'Orders';
    
    // Prepare row data
    const rowData = [
      orderData.timestamp,
      orderData.name,
      orderData.email,
      orderData.phone,
      orderData.telegram,
      orderData.token,
      orderData.network,
      orderData.amount,
      orderData.walletAddress,
      orderData.transactionLink,
      orderData.creatorCode,
      orderData.discount,
      orderData.finalPrice,
      orderData.status
    ];
    
    // Append to Google Sheets using Apps Script Web App
    const SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
    
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: rowData })
    });
    
    if (response.ok) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    }
    
    throw new Error('Failed to submit order');
    
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to submit order' })
    };
  }
};