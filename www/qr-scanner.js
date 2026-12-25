/* SCOC Bahri offline QR scanner. QR codes only open the official platform; they never authenticate or grant membership. */
(function () {
  'use strict';
  const OFFICIAL_HOST = 'scoc-bahri-complete.onrender.com';
  let stream = null, frame = 0, active = false, lastValue = '';
  const $ = id => document.getElementById(id);
  function ensureUI() {
    if ($('scocQrScanner')) return;
    const modal = document.createElement('div');
    modal.id = 'scocQrScanner'; modal.hidden = true;
    modal.innerHTML =
      '<div class="scoc-qr-backdrop" data-qr-close></div>' +
      '<section class="scoc-qr-dialog" role="dialog" aria-modal="true" aria-labelledby="scocQrTitle">' +
      '<header><div><strong id="scocQrTitle">مسح رمز QR الرسمي</strong><p>وجّه الكاميرا إلى رمز منصة SCOC Bahri</p></div><button type="button" id="scocQrClose" aria-label="إغلاق">×</button></header>' +
      '<div class="scoc-qr-camera"><video id="scocQrVideo" playsinline muted></video><div class="scoc-qr-frame"></div></div>' +
      '<p id="scocQrStatus" role="status" aria-live="polite">سيطلب التطبيق إذن الكاميرا عند بدء المسح.</p>' +
      '<div class="scoc-qr-actions"><button type="button" id="scocQrStart">بدء المسح</button><button type="button" id="scocQrImage">اختيار صورة QR</button><button type="button" id="scocQrStop">إيقاف الكاميرا</button></div>' +
      '<small>يُقبل رابط المنصة الرسمي فقط. المسح لا يمنح العضوية ولا يتجاوز تسجيل الدخول والتحقق.</small>' +
      '<input type="file" id="scocQrFile" accept="image/*" hidden><canvas id="scocQrCanvas" hidden></canvas></section>';
    const style = document.createElement('style');
    style.textContent =
      '#scocQrScanner{position:fixed;inset:0;z-index:10050}#scocQrScanner[hidden]{display:none}' +
      '.scoc-qr-backdrop{position:absolute;inset:0;background:#061329dc;backdrop-filter:blur(8px)}' +
      '.scoc-qr-dialog{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(480px,calc(100% - 24px));max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#17233c);border:1px solid var(--line,#ddd);border-radius:22px;padding:18px;box-shadow:0 28px 90px #0007}' +
      '.scoc-qr-dialog header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}.scoc-qr-dialog header strong{font-size:18px}.scoc-qr-dialog header p{margin:4px 0 0;color:var(--muted,#68758d);font-size:12px}' +
      '#scocQrClose{width:38px;height:38px;border:0;border-radius:12px;background:var(--surface2,#edf1f8);font-size:24px;color:inherit}' +
      '.scoc-qr-camera{position:relative;background:#050a12;border-radius:16px;overflow:hidden;aspect-ratio:4/3;display:grid;place-items:center}#scocQrVideo{width:100%;height:100%;object-fit:cover}.scoc-qr-frame{position:absolute;width:min(68%,250px);aspect-ratio:1;border:3px solid #e9c66e;border-radius:18px;box-shadow:0 0 0 999px #0003}' +
      '#scocQrStatus{min-height:24px;font-size:13px;color:var(--muted,#68758d);line-height:1.7}.scoc-qr-actions{display:flex;gap:8px;flex-wrap:wrap}.scoc-qr-actions button{border:0;border-radius:12px;padding:11px 14px;background:#246bb5;color:#fff;font-weight:800}.scoc-qr-actions button:nth-child(2){background:#d6ad55;color:#102d56}.scoc-qr-actions button:nth-child(3){background:var(--surface2,#edf1f8);color:inherit}.scoc-qr-dialog small{display:block;margin-top:12px;color:var(--muted,#68758d);line-height:1.7}';
    document.head.appendChild(style); document.body.appendChild(modal);
    $('scocQrClose').onclick = close; modal.querySelector('[data-qr-close]').onclick = close;
    $('scocQrStart').onclick = start; $('scocQrStop').onclick = stop;
    $('scocQrImage').onclick = () => $('scocQrFile').click(); $('scocQrFile').onchange = scanImage;
  }
  function setStatus(message) { const node = $('scocQrStatus'); if (node) node.textContent = message; }
  function open() { ensureUI(); $('scocQrScanner').hidden = false; setStatus('اضغط «بدء المسح» للسماح باستخدام الكاميرا.'); }
  function close() { stop(); if ($('scocQrScanner')) $('scocQrScanner').hidden = true; }
  function stop() {
    active = false; if (frame) cancelAnimationFrame(frame); frame = 0;
    if (stream) stream.getTracks().forEach(track => track.stop()); stream = null;
    const video = $('scocQrVideo'); if (video) video.srcObject = null;
  }
  function approvedPlatformUrl(raw) {
    let url; try { url = new URL(raw); } catch (_) { throw new Error('الرمز لا يحتوي على رابط صالح.'); }
    if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== OFFICIAL_HOST ||
        !['/', '/index.html'].includes(url.pathname) || url.username || url.password) {
      throw new Error('هذا ليس رمز الوصول الرسمي لمنصة SCOC Bahri.');
    }
    return url.href;
  }
  function handleValue(raw) {
    if (!raw || raw === lastValue) return; lastValue = raw; stop();
    let target; try { target = approvedPlatformUrl(raw); }
    catch (error) { setStatus(error.message); lastValue = ''; return; }
    setStatus('تم التعرّف على رابط المنصة الرسمي. يلزم تسجيل الدخول والتحقق من العضوية كالمعتاد.');
    if (confirm('تم العثور على رمز SCOC Bahri الرسمي. هل تريد فتح بوابة المنصة؟')) { close(); window.location.href = target; }
    else { lastValue = ''; setStatus('يمكنك إعادة توجيه الكاميرا لمسح رمز آخر.'); }
  }
  async function start() {
    ensureUI(); stop(); lastValue = '';
    if (!window.jsQR) { setStatus('تعذر تحميل قارئ QR المضمّن.'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setStatus('الكاميرا غير متاحة. استخدم «اختيار صورة QR».'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
      const video = $('scocQrVideo'); video.srcObject = stream; await video.play(); active = true;
      setStatus('وجّه الكاميرا إلى رمز QR.'); scanFrame();
    } catch (error) {
      stop(); const reason = error && error.name === 'NotAllowedError' ? 'لم يُسمح باستخدام الكاميرا. فعّل إذن الكاميرا للتطبيق.' :
        error && error.name === 'NotFoundError' ? 'لم يتم العثور على كاميرا في الجهاز.' : 'تعذر تشغيل الكاميرا: ' + (error.message || error);
      setStatus(reason);
    }
  }
  function scanFrame() {
    if (!active) return;
    const video=$('scocQrVideo'),canvas=$('scocQrCanvas');
    if(video&&video.readyState>=2&&video.videoWidth){
      const width=Math.min(video.videoWidth,960),scale=width/video.videoWidth;
      canvas.width=width;canvas.height=Math.round(video.videoHeight*scale);
      const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(video,0,0,canvas.width,canvas.height);
      const pixels=context.getImageData(0,0,canvas.width,canvas.height);
      const code=window.jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'});
      if(code&&code.data){handleValue(code.data);return;}
    }
    frame=requestAnimationFrame(scanFrame);
  }
  async function scanImage() {
    const file=$('scocQrFile').files&&$('scocQrFile').files[0];$('scocQrFile').value='';if(!file)return;
    try{
      if(!window.jsQR)throw new Error('قارئ QR غير جاهز.');
      const bitmap=await createImageBitmap(file),canvas=$('scocQrCanvas');
      const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close&&bitmap.close();const pixels=context.getImageData(0,0,canvas.width,canvas.height);
      const code=window.jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'});
      if(!code||!code.data)throw new Error('لم يتم العثور على رمز QR في الصورة.');handleValue(code.data);
    }catch(error){setStatus(error.message||'تعذر قراءة صورة QR.');}
  }
  function boot(){
    ensureUI();const button=$('scoc-home-qr');if(button)button.onclick=open;
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  window.SCOCBahriQR={open,close,start,stop};
})();