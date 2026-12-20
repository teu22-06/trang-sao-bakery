const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyQKPW9JW7gqs0jwkx2o9SfWrN0yM2Wwqd5vTpPKczKckyoEZkSwlQK1GJc-s3Mzrp3/exec';
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ok:false});
  try {
    const input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const keys = ['name','phone','date','payment','address','items','total','timestamp'];
    if (!input || ['name','phone','items'].some(k => typeof input[k] !== 'string' || !input[k].trim())) return res.status(400).json({ok:false});
    const payload = {};
    for (const key of keys) {
      if (typeof input[key] !== 'string' || input[key].length > 5000) return res.status(400).json({ok:false});
      payload[key] = input[key];
    }
    const response = await fetch(SCRIPT_URL, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(payload), signal:AbortSignal.timeout(20000)});
    if (!response.ok || (await response.text()).trim() !== 'OK') throw new Error('Unconfirmed write');
    return res.status(200).json({ok:true});
  } catch (_) {
    return res.status(502).json({ok:false,error:'Chưa xác nhận lưu đơn. Vui lòng liên hệ tiệm trước khi gửi lại để tránh trùng đơn.'});
  }
};
