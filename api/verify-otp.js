import { sql } from "@vercel/postgres";
export default async function handler(req,res){
  const { phone, code, name } = req.body;
  const { rows } = await sql`SELECT * FROM otps WHERE phone=${phone} AND code=${code} AND expires_at > NOW()`;
  if(rows.length===0) return res.json({success:false});
  await sql`INSERT INTO users (phone, name) VALUES (${phone}, ${name}) ON CONFLICT (phone) DO UPDATE SET name=${name}`;
  await sql`DELETE FROM otps WHERE phone=${phone}`;
  res.json({success:true});
}
