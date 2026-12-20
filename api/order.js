const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyvKHwyadwkJGZ-6EshBY0qom_3ooYJ8JgXhHMYY4mmO0SREfL0WEtyP7r8Zaocj1P36A/exec';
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
    const response = await fetch(SCRIPT_URL, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(payload), signal:AbortSignal.timeout(45000)});
    const text = (await response.text()).trim();
    let data;
    try { data = JSON.parse(text); } catch (_) {}
    if (!response.ok || !(text === 'OK' || data?.ok === true || data?.status === 'success' || data?.result === 'success')) {
      const denied = response.status === 401 || response.status === 403 || /accounts\.google\.com|Sign in|Authorization is required/i.test(text);
      return res.status(502).json({ok:false,error:denied
        ? 'Google chưa cho phép nhận đơn. Vui lòng liên hệ tiệm để kiểm tra quyền triển khai Apps Script.'
        : 'Google chưa xác nhận ghi đơn vào bảng. Vui lòng liên hệ tiệm trước khi gửi lại để tránh trùng đơn.'});
    }
    return res.status(200).json({ok:true});
  } catch (_) {
    return res.status(502).json({ok:false,error:'Chưa xác nhận lưu đơn. Vui lòng liên hệ tiệm trước khi gửi lại để tránh trùng đơn.'});
  }
};
