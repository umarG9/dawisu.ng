// api/buy-tv.js - DSTV / GOTV / Startimes via VTpass
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { serviceID, smartcard_number, variation_code, phone, amount } = req.body;
    // serviceID: dstv, gotv, startimes
    // variation_code: e.g dstv-padi, dstv-yanga, dstv-compact etc

    if (!serviceID || !smartcard_number || !variation_code || !phone) {
      return res.status(400).json({ error: 'Cika Smartcard, Package da Phone' });
    }

    const request_id = `DAWISU-TV-${Date.now()}-${Math.floor(Math.random()*1000)}`;

    const response = await fetch('https://api-service.vtpass.com/api/pay', {
      method: 'POST',
      headers: {
        'api-key': process.env.VTPASS_API_KEY,
        'secret-key': process.env.VTPASS_SECRET_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        request_id,
        serviceID,
        billersCode: smartcard_number,
        variation_code,
        amount: amount,
        phone: phone
      })
    });

    const data = await response.json();
    console.log('VTpass TV:', data);

    if (data.code === '000') {
      return res.status(200).json({ success: true, message: 'DSTV/GOTV an biya!', data: data.content, request_id });
    } else {
      return res.status(400).json({ success: false, error: data.response_description || 'Biyan ya gaza', details: data });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, error: 'Server error: ' + e.message });
  }
}
