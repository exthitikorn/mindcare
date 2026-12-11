const fs=require('fs'),assert=require('assert');
const baseUrl=(process.env.MINDCARE_BASE_URL||'http://127.0.0.1:8000').replace(/\/$/,'');
const lucideSpriteIds=new Set([...fs.readFileSync('assets/icons/lucide/sprite.svg','utf8').matchAll(/<symbol id="([^"]+)"/g)].map(match=>match[1]));
(async()=>{
  const tabs=await (await fetch('http://127.0.0.1:9228/json/list')).json();
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
  let id=0;const pending=new Map(),errors=[],accessibility=[];
  ws.onmessage=event=>{
    const message=JSON.parse(event.data);
    if(message.id){const p=pending.get(message.id);pending.delete(message.id);if(message.error)p.reject(Error(JSON.stringify(message.error)));else p.resolve(message.result)}
    if(message.method==='Runtime.exceptionThrown'){const error=message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text;errors.push(error);console.error(error)}
    if(message.method==='Network.responseReceived' && message.params.response.status>=400 && message.params.response.url.startsWith(baseUrl+'/') && !message.params.response.url.endsWith('favicon.ico'))errors.push(message.params.response.status+' '+message.params.response.url);
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  const wait=async expression=>{const until=Date.now()+12000;while(Date.now()<until){try{if(await evaluate(expression))return}catch{}await new Promise(r=>setTimeout(r,100))}throw Error('Timed out: '+expression)};
  const open=async route=>{const previousOrigin=await evaluate('performance.timeOrigin').catch(()=>0);await send('Page.navigate',{url:baseUrl+'/'+route});await wait(`document.readyState==='complete' && typeof prepareScreen==='function' && performance.timeOrigin!==${previousOrigin}`)};
  const audit=async route=>{
    const missing=await evaluate("[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(el=>!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&![...(el.labels||[])].some(label=>label.textContent.trim())).map(el=>el.outerHTML.slice(0,180))");
    if(missing.length)accessibility.push({route,missing});
  };
  await send('Page.enable');
  await send('Page.navigate',{url:'about:blank'});
  await wait("location.href==='about:blank' && document.readyState==='complete'");
  await send('Runtime.enable');await send('Network.enable');
  await send('Network.setCacheDisabled',{cacheDisabled:true});
  await open('staff/login.html');
  await evaluate('window.MINDCARE_ENTRY.reset=true;sessionStorage.clear()');
  await open('staff/login.html');
  assert(await evaluate("document.querySelector('.password-toggle use')?.getAttribute('href').endsWith('#eye')"),'Staff login should use the Lucide eye icon');
  await evaluate('togglePassword()');
  assert(await evaluate("document.querySelector('.password-toggle use')?.getAttribute('href').endsWith('#eye-off')"),'Staff password visibility should switch to the Lucide eye-off icon');
  await evaluate('togglePassword()');
  await open('staff/home.html');await wait("location.pathname.endsWith('/staff/login.html')");
  await open('staff/otp.html');await wait("location.pathname.endsWith('/staff/login.html')");
  await open('admin/a_home.html');await wait("location.pathname.endsWith('/admin/login.html')");
  await open('staff/login.html');
  await evaluate("sessionStorage.clear();document.querySelector('#staffEmail').value='invalid';document.querySelector('.b.w').click()");
  assert(await evaluate("document.querySelector('#staffEmail').getAttribute('aria-invalid')==='true'"));
  await evaluate("document.querySelector('#staffEmail').value='demo@example.com';document.querySelector('.b.w').click()");
  await wait("location.pathname.endsWith('/staff/otp.html') && document.querySelector('.otp')");
  await evaluate('verifyOtp()');assert(await evaluate("document.querySelector('#oe').textContent.length>0"));
  await evaluate('fillOtp();verifyOtp()');
  await wait("location.pathname.endsWith('/staff/home.html') && document.querySelector('#staff-role')");
  await evaluate("document.querySelector('#staff-role').value='counter';document.querySelector('#staff-role').dispatchEvent(new Event('change'))");
  await wait("document.querySelector('#walkin-form') && S.staffRole==='counter'");
  await evaluate("document.querySelector('#walkin').open=true;document.querySelector('#walkin-form').requestSubmit()");
  assert(await evaluate("document.querySelector('#walkin-name').getAttribute('aria-invalid')==='true'"));
  const before=await evaluate('S.visits.length');
  await evaluate("document.querySelector('#walkin-name').value='<img src=x onerror=alert(1)>';document.querySelector('#walkin-phone').value='0812345678';document.querySelector('#walkin-form').requestSubmit()");
  assert.equal(await evaluate('S.visits.length'),before+1);
  assert.equal(await evaluate("document.querySelectorAll('#mainw img').length"),0);
  assert(await evaluate("document.querySelector('#mainw').textContent.includes('<img src=x')"));
  await evaluate("document.querySelector('#walkin-client').value=String(P.length-1);document.querySelector('#walkin-form').requestSubmit()");
  assert.equal(await evaluate('S.visits.length'),before+1);
  const walkId=await evaluate('S.visits.at(-1).id');
  await evaluate(`changeVisitStatus(${JSON.stringify(walkId)},'cancelled')`);
  assert.equal(await evaluate('S.visits.at(-1).status'),'cancelled');
  await evaluate(`changeVisitStatus(${JSON.stringify(walkId)},'checked_in')`);
  assert.equal(await evaluate('S.visits.at(-1).status'),'cancelled');
  assert.equal(await evaluate("hasSlot('p1',CLINIC_DAY,'09:30',30)"),false);
  assert.equal(await evaluate("hasSlot('p1',CLINIC_DAY,'12:00',30)"),false);
  assert.equal(await evaluate("hasSlot('p2',CLINIC_DAY,'16:00',50)"),true);
  assert.equal(await evaluate("hasSlot('p2',CLINIC_DAY,'16:15',50)"),false);
  assert.equal(await evaluate("hasSlot('p1',CLINIC_DAY,'15:20',30)"),false);
  assert.equal(await evaluate("hasSlot('p1',CLINIC_DAY,'15:30',50)"),true);
  assert(await evaluate("(()=>{const original=S.visits;S.visits=[9,10,11,13,14,15,16].map((h,i)=>({id:'full-'+i,provider:'p2',date:CLINIC_DAY,time:String(h).padStart(2,'0')+':00',minutes:50,status:'confirmed'}));const empty=freeSlots('p2','consult').length===0;S.visits=original;return empty})()"));
  await evaluate("S.staffRole='psychologist';changeVisitStatus('apt-0','in_service')");
  assert.equal(await evaluate("S.visits[0].status"),'in_service');
  await evaluate("changeVisitStatus('apt-1','in_service')");
  assert.equal(await evaluate("S.visits[1].status"),'checked_in');
  await evaluate("changeVisitStatus('apt-0','done');changeVisitStatus('apt-0','checked_in')");
  assert.equal(await evaluate("S.visits[0].status"),'done');
  await evaluate("S.staffRole='counter';S.queueChannel='clinic';S.queueSource='walk_in';render()");
  assert(await evaluate("visibleVisits().every(v=>v.channel==='clinic'&&v.source==='walk_in')"));
  await evaluate("S.queueChannel='online';S.queueSource='walk_in';render()");
  assert.equal(await evaluate('visibleVisits().length'),0);
  await evaluate("S.queueChannel='';S.queueSource='';saveDemoState()");
  await evaluate("render();document.querySelector('[data-reschedule=\"apt-2\"]').elements.time.value='09:00';document.querySelector('[data-reschedule=\"apt-2\"]').requestSubmit()");
  assert.equal(await evaluate("S.visits.find(v=>v.id==='apt-2').time"),'11:00');
  assert(await evaluate("document.querySelector('#reschedule-apt-2').getAttribute('aria-invalid')==='true'"));
  await evaluate("document.querySelector('[data-reschedule=\"apt-2\"]').elements.time.value='16:00';document.querySelector('[data-reschedule=\"apt-2\"]').requestSubmit()");
  assert.equal(await evaluate("S.visits.find(v=>v.id==='apt-2').time"),'16:00');
  await evaluate("document.querySelectorAll('.sidebar-nav .nv')[1].focus()");
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await wait("location.pathname.endsWith('/sched.html') && document.querySelector('#walkin-form')");
  await evaluate("go('clients')");await wait("location.pathname.endsWith('/clients.html') && document.querySelector('#cb')");
  assert(await evaluate("document.querySelector('#cb').textContent.includes('<img src=x')"));
  // Check each protected entry point after its role completes the demo login flow.
  for(const role of ['staff','admin']){
    if(role==='admin'){
      await open('admin/login.html');await evaluate("sessionStorage.removeItem('mindcare-demo-admin')");await open('admin/login.html');
      await evaluate("document.querySelector('#staff-login-form').requestSubmit()");await wait("location.pathname.endsWith('/admin/otp.html') && S.authPending===true");
      await evaluate('fillOtp();verifyOtp()');await wait("location.pathname.endsWith('/admin/a_home.html') && S.authenticated===true");
    }
    for(const file of fs.readdirSync(role).filter(f=>f.endsWith('.html'))){
      if(role==='staff')await evaluate("S.staffRole='psychologist';saveDemoState()");
      if(file==='otp.html')await evaluate("S.authPending=true;saveDemoState()");
      await open(role+'/'+file);
      assert(await evaluate("document.querySelector('#app').textContent.trim().length>20"),role+'/'+file);
      const iconRefs=await evaluate("[...document.querySelectorAll('.mc-icon use')].map(use=>use.getAttribute('href'))");
      assert(iconRefs.every(href=>href?.includes('../assets/icons/lucide/sprite.svg#')&&lucideSpriteIds.has(href.split('#')[1])),role+'/'+file+' emoji icons should resolve to local Lucide symbols');
      await audit(role+'/'+file);
    }
  }
  await open('admin/a_users.html');
  await evaluate("S.addU=1;render();document.querySelector('#nn').value='Demo';document.querySelector('#ne').value='bad';addUser()");
  assert(await evaluate("document.querySelector('#ne').getAttribute('aria-invalid')==='true'"));
  const users=await evaluate('S.U.length');
  await evaluate("document.querySelector('#nn').value='<img src=x onerror=alert(1)>';document.querySelector('#ne').value='new@example.com';addUser()");
  assert.equal(await evaluate('S.U.length'),users+1);
  assert.equal(await evaluate("document.querySelectorAll('#ub img').length"),0);
  await evaluate("S.addU=1;render();document.querySelector('#nn').value='Duplicate';document.querySelector('#ne').value='new@example.com';addUser()");
  assert.equal(await evaluate('S.U.length'),users+1);
  await open('mobile/index.html');
  await evaluate("document.querySelector('#loginEmail').value='bad';document.querySelector('#loginPassword').value='';submitLogin()");
  assert(await evaluate("document.querySelector('#loginEmail').getAttribute('aria-invalid')==='true'"));
  await evaluate("go('reg')");await wait("location.pathname.endsWith('/mobile/reg.html') && typeof submitRegister==='function' && document.querySelector('#regName')");await evaluate('submitRegister()');
  assert(await evaluate("document.querySelector('#regName').getAttribute('aria-invalid')==='true'"));
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  for(const file of fs.readdirSync('mobile/pages').filter(f=>f.endsWith('.js'))){
    const screen=file.slice(0,-3);
    await evaluate(`S.stack=[${JSON.stringify(screen)}];render()`);
    assert(await evaluate("document.querySelector('#mn').textContent.length>10"),screen);
    await audit('mobile/'+screen);
  }
  for(const file of fs.readdirSync('mobile/pages').filter(f=>f.endsWith('.js'))){
    const screen=file.slice(0,-3);
    await open('mobile/'+screen+'.html');
    const iconRefs=await evaluate("[...document.querySelectorAll('.mc-icon use')].map(use=>use.getAttribute('href'))");
    assert(iconRefs.every(href=>href?.includes('../assets/icons/lucide/sprite.svg#')&&lucideSpriteIds.has(href.split('#')[1])),screen+' emoji icons should resolve to local Lucide symbols');
    if(screen==='home')assert(await evaluate("document.querySelector('.av')?.textContent.trim() && !document.querySelector('.av .mc-icon')"),'Provider portraits should remain illustrations rather than become interface icons');
    if(screen==='login'){
      assert(await evaluate("document.querySelector('.password-toggle use')?.getAttribute('href').endsWith('#eye')"),'Mobile login should use the Lucide eye icon');
      await evaluate('togglePassword()');
      assert(await evaluate("document.querySelector('.password-toggle use')?.getAttribute('href').endsWith('#eye-off')"),'Mobile password visibility should switch to the Lucide eye-off icon');
      await evaluate('togglePassword()');
    }
    if(screen==='book'&&process.env.MINDCARE_BOOK_SCREENSHOT){
      await evaluate("S.bd=0;S.bt='13:00';render()");
      const screenshot=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(process.env.MINDCARE_BOOK_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
    }
    if(screen==='appts'&&process.env.MINDCARE_APPTS_SCREENSHOT){
      await evaluate("S.tab='up';render()");
      const screenshot=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(process.env.MINDCARE_APPTS_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
    }
    if(screen==='appts'){
      await evaluate("S.tab='up';render()");
      assert(await evaluate("appointmentsForTab('up').length>0 && appointmentsForTab('up').every(appointment=>mobileAppointmentUpcoming(appointment))"),'Upcoming tab should contain only future appointments');
      assert(await evaluate("document.querySelector('.appointment-card')?.querySelector('.appointment-chevron') && document.querySelector('.appointment-card')?.getAttribute('aria-label')?.includes('ดูรายละเอียด')"),'Appointment cards should clearly announce that they open details');
      await evaluate("S.tab='past';render()");
      assert(await evaluate("appointmentsForTab('past').length>0 && !document.querySelector('.appointment-tip')"),'Past tab should show history without upcoming-only advice');
      await evaluate("S.tab='can';render()");
      assert(await evaluate("document.querySelector('.appointment-empty')?.textContent.includes('ยังไม่มีนัดหมายที่ยกเลิก') && !document.querySelector('.appointment-tip')"),'Cancelled tab should have its own empty state');
      await evaluate("S.tab='up';render()");
    }
    if(screen==='notif'){
      assert.equal(await evaluate("document.querySelectorAll('.notification-card').length"),5,'All notifications should be visible on first entry, including a legacy all filter');
      await evaluate("[...document.querySelectorAll('.chip')].find(button=>button.textContent==='นัดหมาย').click()");
      assert.equal(await evaluate("document.querySelectorAll('.notification-card').length"),3,'Appointment filter should show its notifications');
      await evaluate("[...document.querySelectorAll('.chip')].find(button=>button.textContent==='ทั้งหมด').click()");
      assert.equal(await evaluate("document.querySelectorAll('.notification-card').length"),5,'All filter should restore every notification');
    }
    if(screen==='book'){
      assert(await evaluate("document.querySelector('.booking-sticky') && document.querySelectorAll('.booking-day').length===6 && document.querySelectorAll('.booking-time').length>0 && !document.querySelector('.booking-days').textContent.includes('พฤ.')"),'Booking should show only counselor roster dates and their time slots');
      assert(await evaluate("document.querySelector('.booking-sticky').getBoundingClientRect().bottom<=document.querySelector('#bar').getBoundingClientRect().top"),'Booking action should remain above bottom navigation');
      await evaluate('selectBookingDay(2)');
      assert(await evaluate("document.querySelector('.booking-time span') && [...document.querySelectorAll('.booking-time')].find(button=>button.textContent.includes('14:00')).disabled"),'Busy appointment times should be disabled');
      await evaluate('selectBookingDay(0)');
    }
    assert(await evaluate(`typeof V[${JSON.stringify(screen)}]==='function'`),screen+' renderer should be loaded before checking the page');
    assert(await evaluate("document.querySelectorAll('#ph h1').length===1"),screen+' should have one visible page heading; found '+await evaluate("JSON.stringify({path:location.pathname,headings:[...document.querySelectorAll('#ph h1')].map(h=>h.textContent),main:document.querySelector('#mn')?.textContent.slice(0,80)})"));
    assert(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),screen+' should not overflow the viewport');
    assert(await evaluate("document.querySelector('#mn').scrollWidth<=document.querySelector('#mn').clientWidth+1"),screen+' content should not overflow horizontally: '+await evaluate("JSON.stringify({main:[document.querySelector('#mn').clientWidth,document.querySelector('#mn').scrollWidth],overflow:[...document.querySelectorAll('#mn *')].filter(element=>element.scrollWidth>element.clientWidth+1).map(element=>({tag:element.tagName,className:element.className,width:element.clientWidth,scroll:element.scrollWidth,display:getComputedStyle(element).display,wrap:getComputedStyle(element).overflowWrap,white:getComputedStyle(element).whiteSpace,text:element.textContent.trim().slice(0,50)})).slice(0,8)})"));
    if(!['login','reg','otp','call'].includes(screen)){
      assert(await evaluate("document.querySelectorAll('#bar [aria-current=page]').length===1"),screen+' should identify the current navigation section');
      assert(await evaluate("getComputedStyle(document.querySelector('#bar .mobile-nav-item>span:not(.mobile-nav-icon)')).fontSize==='12px'"),screen+' navigation labels should use compact text');
      assert(await evaluate("document.querySelector('#bar').getBoundingClientRect().height<=90"),screen+' navigation should stay compact');
      assert(await evaluate("document.querySelectorAll('#bar .mobile-nav-svg use').length===5 && document.querySelector('#bar .mobile-nav-svg use').getAttribute('href').endsWith('#house') && document.querySelector('.mobile-nav-svg').getBBox().width>0"),screen+' should render all five Lucide navigation icons from the local sprite');
    }
    if(screen==='profile'&&process.env.MINDCARE_MOBILE_SCREENSHOT){
      const screenshot=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(process.env.MINDCARE_MOBILE_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
    }
  }
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await open('mobile/device.html');
  const originalAppointmentStatus=await evaluate("S.A.find(appointment=>appointment.id===1).st");
  await evaluate("S.cur=1;S.deviceChecks=null;render()");
  assert(await evaluate("[...document.querySelectorAll('.device-check-row .tg')].every(status=>status.textContent.includes('รอตรวจ')) && document.querySelector('.b.pr').disabled"),'Device check should start untested and block entry to the waiting room');
  await evaluate("document.querySelector('.b.ol').click()");
  assert(await evaluate("Object.values(S.deviceChecks).every(Boolean) && !document.querySelector('.b.pr').disabled"),'Mock device test should update all readiness statuses');
  await evaluate("document.querySelector('.b.pr').click()");await wait("location.pathname.endsWith('/mobile/wait.html') && typeof S!=='undefined' && typeof V.wait==='function' && document.querySelector('#mn').textContent.includes('นัดหมายของคุณ')");
  assert(await evaluate("document.querySelector('#mn').textContent.includes('จำลอง')"),'Waiting room should clearly identify the simulated room');
  await evaluate("document.querySelector('.b.pr').click()");await wait("location.pathname.endsWith('/mobile/call.html') && typeof S!=='undefined' && typeof V.call==='function' && document.querySelector('#tmr')");
  assert(await evaluate("document.querySelector('#tmr').textContent==='00:00' && document.querySelector('.call-demo-banner').textContent.includes('ไม่มีการเชื่อมต่อวิดีโอจริง')"),'Call should start at zero and identify itself as a local simulation');
  await evaluate("document.querySelector('[aria-label^=\"ไมโครโฟน\"]').click()");
  assert(await evaluate("document.querySelector('[aria-label=\"ไมโครโฟน ปิด\"]').getAttribute('aria-pressed')==='false'"),'Microphone control should expose its toggled state accessibly');
  await evaluate("document.querySelector('[aria-label^=\"กล้อง\"]').click();document.querySelector('[aria-label^=\"ลำโพง\"]').click();document.querySelector('[aria-label^=\"แสดงข้อความ\"]').click()");
  await evaluate("document.querySelector('#call-message').value='ขอทดสอบข้อความ';document.querySelector('.call-chat-form').requestSubmit()");
  assert(await evaluate("document.querySelector('.call-chat-list').textContent.includes('ขอทดสอบข้อความ')"),'In-call chat should keep sent messages in the local demo');
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelectorAll('.call-controls button').length===5"),'Call controls should fit a phone viewport');
  await evaluate("document.querySelector('.call-controls .x').click()");await wait("location.pathname.endsWith('/mobile/summary.html') && typeof S!=='undefined' && typeof V.summary==='function' && document.querySelector('#hd h1')?.textContent.includes('สรุปหลังการปรึกษา')");
  assert(await evaluate("S.A.find(appointment=>appointment.id===1).st==='done' && document.querySelector('#mn').textContent.includes('ข้อมูลตัวอย่าง')"),'Ending the mock call should mark the appointment complete and show its summary');
  await evaluate("S.A.find(appointment=>appointment.id===1).st="+JSON.stringify(originalAppointmentStatus)+";saveMobileState()");
  await open('mobile/chat.html');
  assert(await evaluate("document.querySelector('.chat-composer') && document.querySelector('.chat-thread')"),'Chat should render its message list and composer');
  assert(await evaluate("document.querySelector('.chat-composer').getBoundingClientRect().bottom<document.querySelector('#bar').getBoundingClientRect().top"),'Chat composer should stay above the bottom navigation');
  await evaluate("document.querySelector('#ci').value='ข้อความทดสอบ';sendC({preventDefault(){}})");
  assert(await evaluate("document.querySelector('.chat-message.is-outgoing .chat-bubble')?.textContent==='ข้อความทดสอบ'"),'Sent demo messages should appear as outgoing bubbles');
  await wait("document.querySelectorAll('.chat-message').length===3");
  assert(await evaluate("document.querySelector('.chat-message.is-incoming:last-child')?.textContent.includes('รับทราบครับ')"),'Demo reply should appear as an incoming bubble');
  if(process.env.MINDCARE_CHAT_SCREENSHOT){
    const screenshot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(process.env.MINDCARE_CHAT_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
  }
  const psychologistHistoryLength=await evaluate('S.chatThreads.psychologist.length');
  const coordinationHistoryLength=await evaluate('S.chatThreads.coordination.length');
  await open('mobile/msgs.html');
  await evaluate("[...document.querySelectorAll('.mobile-conversation')].find(button=>button.textContent.includes('ทีมประสานงาน MindCare Clinic')).click()");
  await wait("location.pathname.endsWith('/mobile/chat.html') && S.chatRecipient==='coordination'");
  assert(await evaluate("document.querySelector('#hd h1').textContent==='ทีมประสานงาน MindCare Clinic' && document.querySelector('.chat-message.is-incoming .chat-bubble').textContent.includes('ทีมประสานงาน')"),'Team coordinator should open its own conversation');
  await evaluate("document.querySelector('#ci').value='สอบถามเรื่องนัดหมาย';sendC({preventDefault(){}})");
  assert(await evaluate("S.chatThreads.coordination.some(message=>message==='สอบถามเรื่องนัดหมาย') && S.chatThreads.psychologist.length==="+psychologistHistoryLength),'Coordinator messages should stay separate from the psychologist conversation');
  await wait(`S.chatThreads.coordination.length===${coordinationHistoryLength+2}`);
  assert(await evaluate("S.chatThreads.coordination.at(-1).includes('ทีมประสานงาน')"),'Coordinator should receive a demo reply in its own thread');
  await evaluate("openChat('psychologist')");
  await wait("location.pathname.endsWith('/mobile/chat.html') && S.chatRecipient==='psychologist'");
  assert(await evaluate("!S.chat.some(message=>message.includes('สอบถามเรื่องนัดหมาย'))"),'Returning to the psychologist thread should not show coordinator messages');
  await open('mobile/profile.html');
  assert(await evaluate("!document.querySelector('#profile-name') && document.querySelector('#mn').textContent.includes('somo@mindcare.co.th') && document.querySelector('#mn').textContent.includes('MC-000123')"),'Profile should open as a read-only summary with HN');
  assert(await evaluate("document.querySelector('.profile-qr-wrap img')?.getAttribute('src')==='assets/checkin-demo.svg'"),'Profile should show its local demo check-in QR code');
  await evaluate('startProfileEdit()');
  assert(await evaluate("document.querySelector('#profile-name') && document.querySelector('#emergency-phone') && document.querySelector('.profile-hn-readonly')"),'Edit action should open profile fields and retain a read-only HN');
  const originalConsent=await evaluate('S.pf.a');
  await evaluate("document.querySelector('.profile-setting [role=switch]').click();cancelProfileEdit()");
  assert.equal(await evaluate('S.pf.a'),originalConsent,'Cancel should discard preference edits');
  await evaluate("startProfileEdit();document.querySelector('#profile-name').value='';document.querySelector('.profile-edit-form').requestSubmit()");
  assert(await evaluate("S.profileEditing && document.querySelector('#profile-name').validity.valueMissing"),'Profile form should require a name');
  await evaluate("document.querySelector('#profile-name').value='ส้มโอ ทดสอบ';document.querySelector('#profile-email').value='demo@example.com';document.querySelector('.profile-edit-form').requestSubmit()");
  assert(await evaluate("!S.profileEditing && document.querySelector('#mn').textContent.includes('ส้มโอ ทดสอบ') && !document.querySelector('#profile-name')"),'Save should return to an updated profile summary');
  if(process.env.MINDCARE_PROFILE_SCREENSHOT){
    const screenshot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(process.env.MINDCARE_PROFILE_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
  }
  await evaluate("S.m2='sms';go('otp',1)");await wait("location.pathname.endsWith('/mobile/otp.html') && document.querySelector('#mobile-resend')");
  assert(await evaluate("document.querySelector('#mobile-resend').hidden && document.querySelector('#mobile-resend').disabled"));
  await evaluate('fillOtp();S.ot=1');
  await wait("S.ot===0 && !document.querySelector('#mobile-resend').hidden");
  assert(await evaluate("document.querySelector('#mobile-countdown').hidden && !document.querySelector('#mobile-resend').disabled"));
  assert.equal(await evaluate("getComputedStyle(document.querySelector('#mobile-resend')).backgroundColor"),'rgba(0, 0, 0, 0)');
  if (process.env.MINDCARE_OTP_SCREENSHOT) {
    await send('Emulation.setDeviceMetricsOverride',{width:430,height:932,deviceScaleFactor:1,mobile:true});
    await evaluate("document.querySelector('#mobile-resend').scrollIntoView({block:'center'})");
    const screenshot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(process.env.MINDCARE_OTP_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
  }
  await evaluate("document.querySelector('#mobile-resend').click()");
  assert(await evaluate("S.ot>0 && document.querySelector('#mobile-resend').hidden && [...document.querySelectorAll('.otp input')].every(input=>!input.value)"));
  assert(await evaluate("document.activeElement===document.querySelector('.otp input')"));
  await evaluate("S.m2='app';render()");
  assert(await evaluate("!document.querySelector('#mobile-resend')"));
  await evaluate("S.bd=0;S.bt='09:00';go('book')");await wait("location.pathname.endsWith('/mobile/book.html') && typeof S!=='undefined' && document.querySelector('#booking-error')");await evaluate('a_book()');
  await wait("location.pathname.endsWith('/mobile/appts.html') && typeof S!=='undefined'");await evaluate("S.bd=0;S.bt='09:30';go('book')");await wait("location.pathname.endsWith('/mobile/book.html') && typeof S!=='undefined' && document.querySelector('#booking-error')");
  assert(await evaluate("[...document.querySelectorAll('.booking-time')].find(button=>button.textContent.includes('09:30')).disabled"),'New bookings should close overlapping slots');
  await evaluate("S.bt='09:30';a_book()");
  assert(await evaluate("document.querySelector('#booking-error').textContent.length>0"));
  await send('Page.navigate',{url:baseUrl+'/'});
  await wait("document.readyState==='complete' && typeof openMob==='function'");
  assert(await evaluate("(()=>{const refs=[...document.querySelectorAll('#land .big .mc-icon use')].map(use=>use.getAttribute('href'));return refs.length===6&&refs[0]==='assets/icons/lucide/sprite.svg#monitor'&&refs[2]==='assets/icons/lucide/sprite.svg#shield'&&refs[4]==='assets/icons/lucide/sprite.svg#smartphone'})()"),'Platform selector should use Lucide icons for app types and action arrows');
  assert(await evaluate("getComputedStyle(document.querySelector('#land .big')).getPropertyValue('--platform-accent').trim().length>0"));
  await evaluate('openMob()');
  await wait("document.querySelector('#mf').contentDocument?.querySelector('#ph')");
  // Mobile width: main app should not overflow horizontally.
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await open('mobile/index.html');
  assert(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'));
  await open('staff/home.html');
  await evaluate("S.staffRole='counter';render()");
  assert(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'));
  if (process.env.MINDCARE_SCREENSHOT) {
    const screenshot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(process.env.MINDCARE_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
  }
  assert.equal(errors.length,0,errors.join('\n'));
  assert.equal(accessibility.length,0,'Fields without accessible names: '+JSON.stringify(accessibility));
  console.log('PASS: Chrome login/OTP, validation, Walk-in, duplicate prevention, escaped names, terminal status, persistence, 17 entry points, 20 mobile screens and mobile login width.');
  ws.close();
})().catch(error=>{console.error(error);process.exit(1)});
