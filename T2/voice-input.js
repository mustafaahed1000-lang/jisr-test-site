(() => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  document.querySelectorAll('[data-voice-input]').forEach(button => {
    const input = document.querySelector(button.dataset.voiceInput);
    if (!input) return;

    const status = document.createElement('span');
    status.className = 'voice-input-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    button.insertAdjacentElement('afterend', status);

    if (!SpeechRecognition) {
      button.title = 'الإملاء الصوتي غير مدعوم في هذا المتصفح';
      button.setAttribute('aria-label', button.title);
      button.addEventListener('click', () => {
        status.textContent = 'استخدم Chrome أو Edge لتجربة الإملاء الصوتي.';
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let listening = false;
    let startingText = '';
    let selectionStart = 0;
    let selectionEnd = 0;
    let finalTranscript = '';
    let interimTranscript = '';

    const renderTranscript = () => {
      const spoken = `${finalTranscript}${interimTranscript}`.trim();
      const before = startingText.slice(0, selectionStart);
      const after = startingText.slice(selectionEnd);
      input.value = [before, spoken, after].filter(Boolean).join(' ');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };

    button.addEventListener('click', () => {
      if (listening) {
        recognition.stop();
        return;
      }
      startingText = input.value;
      selectionStart = input.selectionStart ?? startingText.length;
      selectionEnd = input.selectionEnd ?? selectionStart;
      finalTranscript = '';
      interimTranscript = '';
      status.textContent = '';
      try { recognition.start(); }
      catch { status.textContent = 'تعذر تشغيل الميكروفون. تحقق من صلاحية المتصفح وحاول مجددًا.'; }
    });

    recognition.onstart = () => {
      listening = true;
      button.classList.add('voice-listening');
      button.setAttribute('aria-pressed', 'true');
      button.title = 'جارٍ الاستماع… اضغط للإيقاف';
      button.setAttribute('aria-label', button.title);
      status.textContent = 'جارٍ الاستماع…';
    };

    recognition.onresult = event => {
      interimTranscript = '';
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal) finalTranscript += result[0].transcript;
        else interimTranscript += result[0].transcript;
      }
      renderTranscript();
    };

    recognition.onerror = event => {
      const messages = {
        'not-allowed': 'اسمح للمتصفح باستخدام الميكروفون ثم أعد المحاولة.',
        'service-not-allowed': 'خدمة الإملاء الصوتي غير متاحة في هذا المتصفح.',
        'no-speech': 'لم ألتقط صوتًا. حاول التحدث بوضوح وقرب الميكروفون.',
        network: 'تعذر الاتصال بخدمة الإملاء الصوتي.'
      };
      status.textContent = messages[event.error] || 'تعذر التعرّف على الصوت. حاول مرة أخرى.';
    };

    recognition.onend = () => {
      listening = false;
      button.classList.remove('voice-listening');
      button.setAttribute('aria-pressed', 'false');
      button.title = 'إملاء صوتي';
      button.setAttribute('aria-label', button.title);
      interimTranscript = '';
      if (finalTranscript) renderTranscript();
      status.textContent = finalTranscript ? 'أُضيف النص إلى الرسالة.' : (status.textContent === 'جارٍ الاستماع…' ? '' : status.textContent);
      input.focus();
    };
  });
})();
