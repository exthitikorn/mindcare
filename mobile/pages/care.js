Object.assign(V, {
  care() {
    const plans = [
      { icon: '🌬️', title: 'ฝึกหายใจ 4-7-8', description: 'ฝึกหายใจเพื่อลดความเครียดและช่วยให้นอนหลับง่ายขึ้น', schedule: 'ทุกวัน · ครั้งละ 5 นาที', target: 7, unit: 'ครั้ง', action: 'ฝึกเลย' },
      { icon: '📖', title: 'บันทึกอารมณ์ประจำวัน', description: 'บันทึกความรู้สึก เหตุการณ์ และสิ่งที่ขอบคุณในแต่ละวัน', schedule: 'ทุกวัน · ครั้งละ 5-10 นาที', target: 7, unit: 'วัน', action: 'บันทึกอารมณ์' },
      { icon: '📚', title: 'อ่านบทความแนะนำ', description: 'อ่านบทความแนะนำ 1 เรื่อง เพื่อเข้าใจตนเองและแนวทางดูแลใจ', schedule: 'ภายใน 14 วัน · ประมาณ 15 นาที', target: 1, unit: 'บทความ', action: 'เลือกบทความ' }
    ];
    const items = plans.map((plan, index) => {
      const progress = Math.min(plan.target, Math.max(0, Number(S.plan[index]) || 0));
      const complete = progress >= plan.target;
      const label = complete ? 'ทำครบแล้ว' : `${progress} / ${plan.target} ${plan.unit}`;
      const action = complete ? 'ทบทวนอีกครั้ง' : plan.action;
      return `<article class="card care-plan-card">
        <div class="row care-plan-heading">
          <div class="ic care-plan-icon" aria-hidden="true">${escapeHtml(plan.icon)}</div>
          <div class="f1 care-plan-copy">
            <h2>${escapeHtml(plan.title)}</h2>
            <p class="m">${escapeHtml(plan.description)}</p>
            <p class="m">📅 ${escapeHtml(plan.schedule)}</p>
          </div>
        </div>
        <div class="care-plan-progress">
          <div class="row sp care-plan-progress-label"><span class="m">ความคืบหน้า</span><b>${label}</b></div>
          <div class="bar" role="progressbar" aria-label="ความคืบหน้า: ${escapeHtml(plan.title)}" aria-valuemin="0" aria-valuemax="${plan.target}" aria-valuenow="${progress}"><i style="width:${progress / plan.target * 100}%"></i></div>
        </div>
        <button type="button" class="b ${complete ? 'ol' : 'pr'} care-plan-action" onclick="doPlan(${index})">${action}</button>
      </article>`;
    }).join('');

    return `<h1>แผนดูแลของฉัน</h1>
      <div class="card tint care-plan-assignment">ℹ️ มอบหมายหลังการปรึกษาออนไลน์ โดย <b>นักจิตวิทยา กนกวรรณ C.</b></div>
      ${items}
      <h2 class="care-plan-shortcuts-title">ทางลัดดูแลตัวเอง</h2>
      <div class="grid care-plan-shortcuts">
        <button type="button" onclick="go('mood')"><span aria-hidden="true">😊</span>บันทึกอารมณ์</button>
        <button type="button" onclick="S.q=0;S.ans=[];go('assess')"><span aria-hidden="true">📋</span>แบบประเมิน</button>
        <button type="button" onclick="go('lib')"><span aria-hidden="true">📚</span>คลังความรู้</button>
      </div>
      <div class="card tint m care-plan-tip">💡 <b>ค่อย ๆ ทำตามจังหวะของคุณ</b><br>ทำทีละน้อยอย่างสม่ำเสมอ หากมีข้อสงสัยเกี่ยวกับแผนนี้ ทักข้อความหานักจิตวิทยาได้</div>`;
  }
});
