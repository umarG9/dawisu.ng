// api/buy-electricity.js - NEPA / PHCN via VTpass
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { serviceID, meter_number, meter_type, amount, phone } = req.body;
    // serviceID: kano-electric, kaduna-electric, ikeja-electric, eko-electric, abuja-electric, etc
    // meter_type: prepaid / postpaid

    if (!serviceID || !meter_number || !amount || !phone) {
      return res.status(400).json({ error: 'Cika Meter, Amount da Phone' });
    }

    const request_id = `DAWISU-NEPA-${Date.now()}-${Math.floor(Math.random()*1000)}`;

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
        billersCode: meter_number,
        variation_code: meter_type, // prepaid / postpaid
        amount: amount,
        phone: phone
      })
    });

    const data = await response.json();
    console.log('VTpass Electricity:', data);

    if (data.code === '000') {
      return res.status(200).json({ 
        success: true, 
        message: 'NEPA an biya! Token: ' + (data.content?.transactions?.token || data.content?.purchased_code || 'Duba SMS'), 
        data: data.content, 
        token: data.content?.transactions?.token || data.content?.purchased_code,
        request_id 
      });
    } else {
      return res.status(400).json({ success: false, error: data.response_description || 'Biyan ya gaza', details: data });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, error: 'Server error: ' + e.message });
  }
    }
