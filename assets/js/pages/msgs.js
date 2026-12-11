// Rendering and interactions for the msgs screen.
Object.assign(V, {
  msgs(){
    const t=P[S.thr];
    const query=(S.msgQuery||'').trim().toLocaleLowerCase();
    const threads=P.map((p,i)=>({p,i,last:S.chat[i]?.at(-1)?.[0]||'เริ่มการสนทนา'})).filter(x=>`${x.p[0]} ${x.last}`.toLocaleLowerCase().includes(query));
    return `<div class="messages-page">
      <div class="msgs">
        <aside class="card messages-list" aria-label="รายการสนทนา">
          <div class="messages-search"><label class="sr-only" for="message-search">ค้นหาผู้รับบริการหรือข้อความ</label><input id="message-search" type="search" value="${escapeHtml(S.msgQuery||'')}" placeholder="ค้นหาผู้รับบริการ" oninput="filterMessages(this.value)"></div>
          <div class="messages-threads">${threads.length?threads.map(({p,i,last})=>`<button type="button" class="th ${S.thr==i?'on':''}" aria-current="${S.thr==i?'true':'false'}" onclick="openMessageThread(${i})">${av(p[2])}<span class="f1"><b>${escapeHtml(p[0])}</b><span class="m">${escapeHtml(last.slice(0,42))}</span></span>${i<2?`<span class="messages-unread" aria-label="${2-i} ข้อความที่ยังไม่อ่าน">${2-i}</span>`:''}</button>`).join(''):`<p class="messages-empty">ไม่พบการสนทนาที่ตรงกัน</p>`}</div>
          <p class="messages-demo-note">รายชื่อและข้อความตัวอย่าง</p>
        </aside>
        <section class="card messages-chat" aria-label="บทสนทนา">
          <header class="messages-chat-header">${av(t[2])}<div class="f1"><b>${escapeHtml(t[0])}</b><span class="m">ผู้รับบริการที่ได้รับอนุญาต</span></div>${tag('ok','การสนทนาตัวอย่าง')}</header>
          <div class="messages-transcript" id="message-transcript" aria-live="polite"><div class="messages-date">วันนี้</div>${S.chat[S.thr].map(c=>`<div class="bub ${c[1]?'me2':''}">${escapeHtml(c[0])}</div>`).join('')}${S.thr==0?`<div class="bub me2 messages-attachment">📄 คู่มือการฝึกหายใจ 4-7-8.pdf <span>1.2 MB</span></div>`:''}</div>
          <form class="messages-compose" onsubmit="sendM();return false"><label class="sr-only" for="ci">พิมพ์ข้อความ</label><input id="ci" autocomplete="off" placeholder="พิมพ์ข้อความ..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendM()}"><button class="b" type="submit" aria-label="ส่งข้อความ">➤ <span>ส่ง</span></button></form>
        </section>
      </div>
      <p class="messages-footer">ข้อความตัวอย่างในเบราว์เซอร์ · ไม่มีระบบส่งข้อความจริง</p>
    </div>`
  }
});

function filterMessages(value){S.msgQuery=value;const input=$('#message-search');const start=input?.selectionStart;render();const next=$('#message-search');next?.focus();if(start!==undefined)next?.setSelectionRange(start,start)}
function openMessageThread(index){S.thr=index;render()}
function sendM(){const input=$('#ci');const v=input?.value.trim();if(!v)return;S.chat[S.thr].push([v,1]);render();const transcript=$('#message-transcript');if(transcript)transcript.scrollTop=transcript.scrollHeight;$('#ci')?.focus()}
