import { sql } from "@vercel/postgres";
export default async function handler(req,res){
  const { phone } = req.body;
  const otp = Math.floor(100000+Math.random()*900000).toString();
  await sql`INSERT INTO otps (phone, code, expires_at) VALUES (${phone}, ${otp}, NOW() + INTERVAL '5 minutes') ON CONFLICT (phone) DO UPDATE SET code=${otp}, expires_at=NOW() + INTERVAL '5 minutes'`;
  const r = await fetch("https://api.ng.termii.com/api/sms/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to: phone.startsWith("0")?"234"+phone.slice(1):phone, from:"DAWISU", sms:`Your DAWISU OTP is ${otp}. Expires in 5 mins.`, type:"plain", channel:"generic", api_key:process.env.TERMII_API_KEY})});
  const d = await r.json();
  res.json({success:true, termii:d});
}
