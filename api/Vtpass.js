export default async function handler(req, res){
  const { service, phone, network, amount } = req.body;
  let serviceID = "";
  if(service==="airtime") serviceID = network.toLowerCase()+"-airtime";
  if(service==="data") serviceID = network.toLowerCase()+"-data";
  if(service==="electricity") serviceID = network.includes("KEDCO") ? "kano-electric" : "abuja-electric";
  const r = await fetch("https://sandbox.vtpass.com/api/pay", {
    method:"POST",
    headers:{ "Content-Type":"application/json", "api-key":process.env.VTPASS_API_KEY, "secret-key":process.env.VTPASS_SECRET_KEY, "public-key":process.env.VTPASS_PUBLIC_KEY },
    body: JSON.stringify({ request_id:"DAWISU-"+Date.now(), serviceID, billersCode:phone, variation_code:"", amount, phone })
  });
  const data = await r.json();
  res.json(data);
}
