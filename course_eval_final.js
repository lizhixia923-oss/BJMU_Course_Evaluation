(() => {
  console.log('🚀 课程测评自动填写脚本启动...');

  // ==================== 1) 单选题：点 i.bh-choice-helper ====================
  const radioInputs = [...document.querySelectorAll('input[type="radio"]')];
  const handledGroups = new Set();
  let radioCount = 0;

  radioInputs.forEach(radio => {
    const name = radio.name;
    if (handledGroups.has(name)) return;

    // 找到同组的第一个 radio（对应"非常符合"）
    const groupRadios = [...document.querySelectorAll(`input[type="radio"][name="${name}"]`)];
    const firstRadio = groupRadios[0];
    if (!firstRadio) return;

    // 找到 i.bh-choice-helper 元素并点击
    const helper = firstRadio.parentElement?.querySelector('i.bh-choice-helper');
    const label = firstRadio.closest('label');
    const target = helper || label || firstRadio;

    // 滚动到可视区域
    target.scrollIntoView({ behavior: 'instant', block: 'center' });

    // 模拟真实点击序列
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    ['mousedown', 'mouseup', 'click'].forEach(evtType => {
      target.dispatchEvent(new MouseEvent(evtType, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: x,
        clientY: y
      }));
    });

    // 确保 radio 被选中
    firstRadio.checked = true;
    firstRadio.dispatchEvent(new Event('change', { bubbles: true }));

    handledGroups.add(name);
    radioCount++;
  });
  console.log(`✅ 单选题已完成 ${radioCount} 题`);

  // ==================== 2) 主观题：填写 textarea.paper_tk ====================
  const subjectiveAnswers = [
    "这门课程内容充实，讲解清晰，理论与实践结合紧密，收获很大。",
    "老师教学认真负责，课堂氛围活跃，师生互动良好，受益匪浅。",
    "课程设置合理，内容深入浅出，对实际工作有很大帮助。",
    "通过学习，我对该领域有了更系统、更深入的理解和认识。",
    "整体满意度很高，教学资源丰富，期待更多相关课程。",
    "教学内容与时俱进，案例分析到位，具有很强的启发性。",
    "课程安排紧凑有序，学习体验良好，达到了预期学习目标。",
    "老师专业知识扎实，能够耐心解答疑难问题，指导有方。",
    "课程对专业发展和能力提升有显著促进作用，值得推荐。",
    "学习过程中收获颇丰，开阔了视野，提升了专业素养。",
    "课堂教学生动有趣，重点突出，能够有效激发学习兴趣。",
    "课程难度适中，循序渐进，适合不同基础的学生学习。"
  ];

  let subjCount = 0;

  // 2A: textarea.paper_tk（课程测评的主观题）
  const textareas = [...document.querySelectorAll('textarea.paper_tk')];
  textareas.forEach((ta, i) => {
    if (ta.offsetParent === null) return;
    const ans = subjectiveAnswers[i % subjectiveAnswers.length];

    ta.value = ans;
    ta.innerText = ans;
    ta.textContent = ans;

    // 触发完整的事件序列
    ta.focus();
    ['focus', 'keydown', 'keypress', 'input', 'keyup', 'change', 'blur'].forEach(evt => {
      ta.dispatchEvent(new Event(evt, { bubbles: true }));
    });

    subjCount++;
    console.log(`📝 主观题[${i}] 已填写`);
  });

  // 2B: 其他 textarea（备用）
  const otherTextareas = [...document.querySelectorAll('textarea:not(.paper_tk)')]
    .filter(ta => ta.offsetParent !== null);
  otherTextareas.forEach((ta, i) => {
    const ans = subjectiveAnswers[(i + textareas.length) % subjectiveAnswers.length];
    ta.value = ans;
    ta.innerText = ans;
    ta.textContent = ans;
    ta.focus();
    ['focus', 'input', 'change', 'blur'].forEach(evt => {
      ta.dispatchEvent(new Event(evt, { bubbles: true }));
    });
    subjCount++;
  });

  // 2C: input[type="text"]
  const textInputs = [...document.querySelectorAll('input[type="text"]')]
    .filter(inp => {
      if (inp.offsetParent === null) return false;
      const attrs = (inp.name + ' ' + inp.id + ' ' + inp.placeholder + ' ' + inp.className).toLowerCase();
      const exclude = ['search', 'user', 'pass', 'phone', 'email', 'name', 'code', 'captcha', 'verify'];
      return !exclude.some(p => attrs.includes(p));
    });
  textInputs.forEach((inp, i) => {
    const ans = subjectiveAnswers[(i + textareas.length + otherTextareas.length) % subjectiveAnswers.length];
    inp.value = ans;
    inp.focus();
    ['focus', 'input', 'change', 'blur'].forEach(evt => {
      inp.dispatchEvent(new Event(evt, { bubbles: true }));
    });
    subjCount++;
  });

  // 2D: contenteditable
  const editables = [...document.querySelectorAll('[contenteditable="true"]')];
  editables.forEach((ed, i) => {
    if (ed.offsetParent === null) return;
    const ans = subjectiveAnswers[(i + textareas.length + otherTextareas.length + textInputs.length) % subjectiveAnswers.length];
    ed.innerText = ans;
    ed.textContent = ans;
    ed.focus();
    ['focus', 'input', 'change', 'blur'].forEach(evt => {
      ed.dispatchEvent(new Event(evt, { bubbles: true }));
    });
    subjCount++;
  });

  console.log(`📝 主观题已完成 ${subjCount} 题`);

  // ==================== 3) 点击提交 ====================
  const clickSubmit = () => {
    // 方式1: 通过 data-action="提交" 找
    let submitBtn = document.querySelector('a[data-action="提交"]');

    // 方式2: 通过 class 和文字找
    if (!submitBtn) {
      const submitTexts = ['提交', '保存', '确认提交', '立即提交', '完成'];
      submitBtn = [...document.querySelectorAll('button, a, div, span, input[type="submit"]')]
        .find(el => submitTexts.some(t => 
          (el.innerText?.trim() || '').includes(t) || 
          (el.value || '').includes(t)
        ));
    }

    if (submitBtn) {
      submitBtn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const rect = submitBtn.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      ['mousedown', 'mouseup', 'click'].forEach(evt => {
        submitBtn.dispatchEvent(new MouseEvent(evt, {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: x,
          clientY: y
        }));
      });
      console.log('🚀 已点击【提交】');
      return true;
    }
    console.warn('⚠️ 未找到【提交】按钮');
    return false;
  };

  // ==================== 4) 轮询确认弹窗 ====================
  const clickConfirm = () => {
    const confirmTexts = ['确定', '确认', '是', 'OK', 'yes', '继续提交'];
    const btn = [...document.querySelectorAll('button, a, div, span')]
      .find(el => confirmTexts.includes(el.innerText?.trim()));
    if (btn) {
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const rect = btn.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      ['mousedown', 'mouseup', 'click'].forEach(evt => {
        btn.dispatchEvent(new MouseEvent(evt, {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: x,
          clientY: y
        }));
      });
      console.log('✅ 已点击【确认】');
      return true;
    }
    return false;
  };

  // ==================== 执行控制 ====================
  setTimeout(() => {
    console.log(`📊 总计：单选 ${radioCount} 题，主观题 ${subjCount} 题`);

    if (clickSubmit()) {
      const timer = setInterval(() => {
        if (clickConfirm()) clearInterval(timer);
      }, 300);
      setTimeout(() => clearInterval(timer), 10000);
    }
  }, 800);

})();