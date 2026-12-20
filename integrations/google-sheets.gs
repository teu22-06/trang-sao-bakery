// Deploy as a web app executing as the spreadsheet owner.
// This endpoint only accepts orders. It never exposes sheet contents.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.name || !d.phone || !d.items) throw new Error('Missing order details');
    lock.waitLock(10000);
    const book = SpreadsheetApp.openById('1p8qRR4gevnUnupbiniM9H_j_6U8DbQCrS5fpsQOgL2M');
    const sheet = book.getSheets().find(s => s.getSheetId() === 1475172972);
    if (!sheet) throw new Error('Order sheet not found');
    // Preserve phone numbers and prevent customer input being interpreted as formulas.
    const text = value => {
      const s = String(value || '').slice(0, 5000);
      return /^[=+@\-\t\r\n]/.test(s) || /^0\d+$/.test(s) ? "'" + s : s;
    };
    if (sheet.getLastRow() === 0) sheet.appendRow(['Thời gian', 'Họ tên', 'Điện thoại', 'Ngày nhận', 'Thanh toán', 'Địa chỉ / ghi chú', 'Sản phẩm', 'Tổng tiền']);
    sheet.appendRow([new Date(), text(d.name), text(d.phone), text(d.date), text(d.payment), text(d.address), text(d.items), text(d.total)]);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:'Unable to save order'})).setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
