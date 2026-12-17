// api/transfer.js - DAWISU Transfer kawai
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST kawai' });

  try {
    const { from_user_id, to_phone, amount, pin } = req.body;
    // from_user_id: wanda ke turawa
    // to_phone: number na wanda za a tura masa (0803...)
    // amount: kudin
    // pin: PIN din wallet (4 digits)

    if (!from_user_id || !to_phone || !amount) {
      return res.status(400).json({ error: 'Cika Phone da Amount' });
    }
    if (Number(amount) < 100) return res.status(400).json({ error: 'Kasa da N100 ba a tura' });

    // 1. Nemo wanda ke turawa
    const { data: sender } = await supabase.from('wallets').select('*').eq('user_id', from_user_id).single();
    if (!sender || sender.balance < Number(amount)) {
      return res.status(400).json({ error: 'Kudin Wallet bai isa ba' });
    }
    // Idan kana da PIN a wallets table, ka duba shi anan
    // if (sender.pin !== pin) return res.status(401).json({ error: 'PIN ba daidai ba' });

    // 2. Nemo wanda za a tura masa da Phone
    const { data: receiver } = await supabase.from('wallets').select('*').eq('phone', to_phone).single();
    if (!receiver) return res.status(404).json({ error: 'Ba a samu wannan number a DAWISU ba' });
    if (receiver.user_id === from_user_id) return res.status(400).json({ error: 'Ba za ka tura wa kanka ba' });

    // 3. Cire daga Sender, Kara wa Receiver
    await supabase.from('wallets').update({ balance: sender.balance - Number(amount) }).eq('user_id', from_user_id);
    await supabase.from('wallets').update({ balance: receiver.balance + Number(amount) }).eq('user_id', receiver.user_id);

    // 4. Rubuta a Transactions
    await supabase.from('transactions').insert([
      { user_id: from_user_id, type: 'transfer_out', amount: Number(amount) },
      { user_id: receiver.user_id, type: 'transfer_in', amount: Number(amount) }
    ]);

    return res.json({ success: true, message: `An tura N${amount} zuwa ${to_phone}`, new_balance: sender.balance - Number(amount) });

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
