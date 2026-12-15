    const byId = (id) => document.getElementById(id);
    const loading = byId('loading');
    const login = byId('login');
    const dashboard = byId('dashboard');
    const logout = byId('logout');
    const settingsForm = byId('settings');

    const fields = {
      broadcast: [
        ['afisha.brand', 'Станция', 40],
        ['play', 'Кнопка запуска эфира', 40],
        ['afisha.date', 'Дата эфира', 40],
        ['afisha.time', 'Время эфира', 60]
      ],
      'poster-title': Array.from({length: 3}, (_, i) =>
        ['afisha.title.' + i, 'Заголовок афиши, строка ' + (i + 1), 30, 'text', i === 0]),
      'poster-note': Array.from({length: 2}, (_, i) =>
        ['afisha.note.' + i, 'Подпись афиши, строка ' + (i + 1), 60, 'text', false]),
      stream: [['stream', 'Поток радио (HTTPS)', 300, 'url']],
      contacts: [
        ['phone', 'Телефон эфира', 30],
        ['telegramDisplay', 'Подпись Telegram', 40, 'text', false],
        ['telegramURL', 'Ссылка Telegram', 200, 'url', false, 'Например, https://t.me/название_канала.'],
        ['maxURL', 'Ссылка MAX', 500, 'url', false, 'Вставьте ссылку из «Поделиться» в MAX. Без ссылки покажем номер телефона из подписи Telegram.']
      ],
      participation: [
        ['participation.0', 'Карточка «Эфир»', 120],
        ['participation.1', 'Карточка «Звонок»', 120],
        ['participation.2', 'Карточка «Telegram и MAX»', 140]
      ],
      'prediction-controls': [
        ['predictionHeading', 'Заголовок предсказаний', 120],
        ['predictionButton', 'Кнопка предсказаний', 50]
      ],
      predictions: Array.from({length: 5}, (_, i) =>
        ['predictions.' + i, 'Предсказание ' + (i + 1), 400, 'textarea']),
      'playlist-controls': [
        ['playlistHeading', 'Заголовок плейлиста', 100],
        ['playlistButton', 'Кнопка плейлиста', 40]
      ],
      playlist: [
        ['playlistText', 'Описание плейлиста', 300, 'textarea', false],
        ['playlistEmbed', 'Адрес вставки Яндекс Музыки', 500, 'url', false,
          'В настройках плейлиста выберите «Поделиться», затем «HTML-код». Скопируйте адрес из src.'],
        ['playlistPublicURL', 'Публичная ссылка на плейлист', 500, 'url', false]
      ],
      memory: [
        ['memoryHeading', 'Заголовок игры', 100],
        ['wish', 'Пожелание под печатью (абзацы через пустую строку)', 1500, 'textarea']
      ],
      mail: [['chat', 'Текст над чатом', 300, 'textarea']]
    };

    let csrf = '';
    let settings = {};
    let messages = [], program={}, reportView=null, catalogView=null, chatTimer=0;
    const sceneLabels={main:'Главная · Театральный зал',orch:'Радио',ann:'Афиша эфира',part:'Контакты',pred:'Предсказания',play:'Опрос',memo:'Шкатулка · Игра мемори',mail:'Чат',fin:'Финал · Занавес',after:'После эфира · Записи'};
    function fillProgram(data){
      program=data;
      byId('counter').value=program.counter||'';
      byId('scene-list').replaceChildren();
      for(const [key,title] of Object.entries(sceneLabels)){
        const label=document.createElement('label'),input=document.createElement('input');
        label.className='scene-toggle';input.type='checkbox';input.name=key;
        input.checked=program.sections[key]===true;label.append(title,input);byId('scene-list').append(label);
      }
    }
    async function saveProgram(patch){
      const result=await request({action:'save_program',patch});
      program=result.program;return program;
    }
    byId('sections-form').onsubmit=e=>{
      e.preventDefault();const sections=Object.fromEntries(Object.keys(sceneLabels).map(k=>[k,e.target.elements[k].checked]));
      run(e.submitter,async()=>{await saveProgram({sections});showNotice('Маршрут сохранён. Изменения видны при новом открытии сайта.');});
    };
    byId('metrika-form').onsubmit=e=>{
      e.preventDefault();run(e.submitter,async()=>{
        const token=byId('ym-token').value.trim();
        if(token){await request({action:'set_metrika_token',token});byId('ym-token').value='';}
        await saveProgram({counter:byId('counter').value.trim()});
        showNotice('Настройки Метрики сохранены.');
      });
    };
    byId('ym-check').onclick=e=>run(e.currentTarget,async()=>{
      const today=new Date(Date.now()+10800000).toISOString().slice(0,10);
      const {metrika}=await request({action:'report',from:today,to:today});
      byId('ym-result').textContent=metrika.available?'Связь установлена. Визитов сегодня: '+metrika.visits:metrika.message;
    });


    function createFields() {
      for (const [group, definitions] of Object.entries(fields)) {
        const container = document.querySelector('[data-fields="' + group + '"]');
        for (const [name, title, size, type = 'text', required = true, hint] of definitions) {
          const field = document.createElement('div');
          const label = document.createElement('label');
          const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
          if (type !== 'textarea') input.type = type;
          input.id = 'setting-' + name;
          input.name = name;
          input.maxLength = size;
          input.required = required;
          label.htmlFor = input.id;
          label.textContent = title;
          field.append(label, input);
          if (hint) {
            const note = document.createElement('p');
            note.id = input.id + '-hint';
            note.className = 'hint';
            note.textContent = hint;
            input.setAttribute('aria-describedby', note.id);
            field.append(note);
          }
          container.append(field);
        }
      }
    }

    function showNotice(message = '', error = false) {
      const current = byId(error ? 'error' : 'status');
      const other = byId(error ? 'status' : 'error');
      other.hidden = true;
      current.textContent = message;
      current.hidden = !message;
      if (message) current.scrollIntoView({block: 'nearest'});
    }

    async function request(data) {
      const options = {credentials: 'same-origin', cache: 'no-store', headers: {Accept: 'application/json'}};
      if (data) {
        options.method = 'POST';
        options.headers['Content-Type'] = 'application/json';
        if (csrf) options.headers['X-CSRF-Token'] = csrf;
        options.body = JSON.stringify(data);
      }
      const response = await fetch('/editor/api', options);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) {
        const error = new Error(result.error || 'Запрос не выполнен. Повторите попытку.');
        error.status = response.status;
        throw error;
      }
      return result;
    }

    function fillSettings(next) {
      settings = next;
      for (const [name] of Object.values(fields).flat()) {
        const value = name.split('.').reduce((entry, key) => entry?.[key], settings);
        settingsForm.elements.namedItem(name).value = name === 'wish' && Array.isArray(value)
          ? value.join('\n\n')
          : value ?? '';
      }
      settingsForm.elements.namedItem('memoryOn').checked = settings.memoryOn !== false;
    }

    function readSettings() {
      const values = new FormData(settingsForm);
      const strings = (prefix, length) => Array.from({length}, (_, i) => values.get(prefix + '.' + i).trim());
      const nullable = (key) => values.get(key).trim() || null;
      const next = {
        ...settings,
        afisha: {
          brand: values.get('afisha.brand').trim(),
          title: strings('afisha.title', 3).filter(Boolean),
          date: values.get('afisha.date').trim(),
          time: values.get('afisha.time').trim(),
          note: strings('afisha.note', 2).filter(Boolean)
        },
        participation: strings('participation', 3),
        predictions: strings('predictions', 5),
        wish: values.get('wish').trim().split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean),
        memoryOn: values.has('memoryOn'),
        telegramURL: nullable('telegramURL'),
        maxURL: nullable('maxURL'),
        playlistEmbed: nullable('playlistEmbed'),
        playlistPublicURL: nullable('playlistPublicURL')
      };
      for (const name of ['stream', 'play', 'phone', 'telegramDisplay', 'predictionHeading', 'predictionButton',
        'playlistHeading', 'playlistText', 'playlistButton', 'memoryHeading', 'chat']) {
        next[name] = values.get(name).trim();
      }
      return next;
    }

    function displayMessages() {
      const container = byId('messages');
      byId('chat-heading').textContent = 'Сообщения чата (' + messages.length + ')';
      container.replaceChildren();
      if (!messages.length) {
        const empty = document.createElement('p');
        empty.textContent = 'Сообщений пока нет.';
        container.append(empty);
        return;
      }

      const date = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow', day: '2-digit', month: '2-digit',
        hour: '2-digit', minute: '2-digit'
      });
      const template = byId('chat-card');
      for (const row of [...messages].sort((a, b) => b.id - a.id)) {
        const card = template.content.firstElementChild.cloneNode(true);
        const form = card.querySelector('form');
        const moderate = card.querySelector('[data-moderate]');
        const hidden = Number(row.deleted) === 1 || row.status === 'hidden';
        const details = [row.name, '#' + row.id];
        if(row.editorial)details.push('официальный ответ');
        const time = new Date(Number(row.ts) * 1000);
        if (!Number.isNaN(time.valueOf())) details.push(date.format(time));
        if (row.parent) details.push('ответ на #' + row.parent);
        if (hidden) details.push('удалено из ленты');
        if (Number(row.edited) === 1) details.push('исправлено');
        card.dataset.hidden = hidden;
        card.querySelector('.meta').textContent = details.join(' · ');
        form.elements.namedItem('name').value = row.name ?? '';
        form.elements.namedItem('text').value = row.text ?? '';
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const values = new FormData(form);
          run(event.submitter, async () => {
            await request({action: 'edit_message', id: row.id, name: values.get('name'), text: values.get('text')});
            await refreshMessages();
            showNotice('Сообщение исправлено.');
          });
        });
        moderate.textContent = hidden ? 'Восстановить' : 'Удалить из ленты';
        moderate.addEventListener('click', () => run(moderate, async () => {
          await request({action: 'moderate', id: row.id, status: hidden ? 'approved' : 'hidden'});
          await refreshMessages();
          showNotice(hidden ? 'Сообщение восстановлено.' : 'Сообщение удалено из ленты.');
        }));
        card.querySelector('.message-body').textContent=row.text||'Фотография';
        if(row.photo&&!hidden){const photo=document.createElement('img');photo.loading='lazy';photo.alt='Фотография из сообщения';photo.src='/api/chat-photo.php?id='+row.id;card.querySelector('.message-body').append(photo);}
        card.querySelector('.reply-box').hidden=hidden;
        let replyKey=null,replySignature='';
        card.querySelector('.editor-reply').onsubmit=e=>{
          e.preventDefault();const form=e.target,sign=form.author.value+'|'+form.reply.value;
          if(sign!==replySignature){replySignature=sign;replyKey=crypto.randomUUID();}
          run(e.submitter,async()=>{
            await request({action:'reply',id:row.id,text:form.reply.value,author:form.author.value,key:replyKey});
            await refreshMessages();showNotice('Ответ опубликован.');
          });
        };
        container.append(card);
      }
    }

    function activatePanel() {
      const requested = location.hash.slice(1);
      const current = ['reports','sections','survey','catalog','texts','metrika','chat','password'].includes(requested) ? requested : 'reports';
      if(!csrf)return;
      if(current==='survey')loadSurvey();
      if(current==='reports'&&!reportView)reportView=window.mountReports(byId('reports-root'),request);
      if(current==='catalog'&&!catalogView)catalogView=window.mountCatalog(byId('catalog-root'),program,saveProgram,()=>csrf);
      clearInterval(chatTimer);
      if(current==='chat')chatTimer=setInterval(async()=>{
        if(document.hidden||dashboard.hidden)return;
        try{const {messages:latest}=await request({action:'chat_page'});
          if(latest.length&&latest[0].id>(messages[0]?.id||0))byId('chat-updates').hidden=false;
        }catch{}
      },15000);
      for (const panel of dashboard.querySelectorAll('[data-panel]')) {
        panel.hidden = panel.dataset.panel !== current;
      }
      for (const link of dashboard.querySelectorAll('nav a[href^="#"]')) {
        if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    }

    function showLogin() {
      csrf = '';
      clearInterval(chatTimer);reportView?.destroy();reportView=null;catalogView=null;program={};byId('catalog-root').replaceChildren();byId('ym-token').value='';
      settings = {};
      messages = [];
      settingsForm.reset();
      byId('password').reset();
      byId('messages').replaceChildren();
      dashboard.hidden = true;
      logout.hidden = true;
      login.hidden = false;
    }

    async function refreshMessages() {
      const result=await request({action:'chat_page'});
      messages=result.messages||[];
      byId('chat-more').hidden=messages.length<50;byId('chat-updates').hidden=true;displayMessages();
    }

    async function loadDashboard() {
      const result = await request();
      csrf = result.csrf ?? '';
      fillSettings(result.settings);fillProgram(result.program);
      messages = result.messages || [];
      byId('chat-more').hidden=messages.length<50;displayMessages();
      activatePanel();
      login.reset();
      login.hidden = true;
      dashboard.hidden = false;
      logout.hidden = false;
    }

    async function run(button, task, {loginAttempt = false} = {}) {
      if (button) button.disabled = true;
      showNotice();
      try {
        await task();
      } catch (error) {
        if (error.status === 401 && !loginAttempt) {
          showLogin();
          showNotice('Сессия истекла. Войдите снова.', true);
        } else {
          showNotice(error.message, true);
        }
      } finally {
        if (button) button.disabled = false;
      }
    }

    login.addEventListener('submit', (event) => {
      event.preventDefault();
      const password = new FormData(login).get('password');
      run(event.submitter, async () => {
        await request({action: 'login', password});
        await loadDashboard();
      }, {loginAttempt: true});
    });

    logout.addEventListener('click', () => run(logout, async () => {
      await request({action: 'logout'});
      showLogin();
      login.elements.namedItem('password').focus();
    }));

    settingsForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const next = readSettings();
      run(event.submitter, async () => {
        const result = await request({action: 'save_settings', settings: next});
        fillSettings(result.settings ?? next);
        showNotice('Настройки сохранены. Сайт покажет их при следующей загрузке.');
      });
    });

    const reset = byId('reset-settings');
    reset.addEventListener('click', () => {
      if (!confirm('Вернуть настройки из архива? Текущие настройки будут заменены.')) return;
      run(reset, async () => {
        await request({action: 'reset_settings'});
        const result = await request();
        csrf = result.csrf ?? csrf;
        fillSettings(result.settings);
        showNotice('Настройки из архива восстановлены.');
      });
    });

    const refresh = byId('refresh-chat');
    refresh.addEventListener('click', () => run(refresh, refreshMessages));

    byId('chat-updates').onclick=e=>run(e.currentTarget,refreshMessages);
    byId('chat-more').onclick=e=>run(e.currentTarget,async()=>{
      const page=await request({action:'chat_page',before:messages.at(-1)?.id});
      messages.push(...page.messages);displayMessages();byId('chat-more').hidden=page.messages.length<50;
    });
    const passwordForm = byId('password');
    passwordForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const {currentPassword, newPassword, confirmPassword} = Object.fromEntries(new FormData(passwordForm));
      if (newPassword !== confirmPassword) {
        showNotice('Новые пароли не совпадают.', true);
        passwordForm.elements.namedItem('confirmPassword').focus();
        return;
      }
      run(event.submitter, async () => {
        const result = await request({action: 'change_password', currentPassword, newPassword, confirmPassword});
        csrf = result.csrf ?? csrf;
        passwordForm.reset();
        showNotice('Пароль изменён.');
      });
    });

    window.addEventListener('hashchange', activatePanel);

    createFields();
    loadDashboard().catch((error) => {
      if (error.status === 503) {
        showNotice('Кабинет станет доступен после настройки секрета ADMIN_PASSWORD в Sites.', true);
      } else {
        showLogin();
        if (error.status !== 401) showNotice(error.message, true);
      }
    }).finally(() => { loading.hidden = true; });

let surveyTracks=[],surveyRequest=0;
async function loadSurvey(){
  const version=++surveyRequest;
  const total=byId('survey-total'),rows=byId('survey-rows'),download=byId('survey-export');
  download.disabled=true;rows.replaceChildren();total.textContent='Загружаем ответы…';
  try {
    const {tracks}=await request({action:'survey_results'});
    if(version!==surveyRequest||!csrf)return;
    surveyTracks=tracks;
    for(const track of tracks){
      const row=rows.insertRow();
      row.insertCell().textContent=track.title;
      row.insertCell().textContent=track.votes;
    }
    const votes=tracks.reduce((sum,track)=>sum+track.votes,0);
    total.textContent=votes?'Всего ответов: '+votes+' · Треков: '+tracks.length:'Ответов пока нет.';
    download.disabled=!votes;
  } catch(error){if(version===surveyRequest)total.textContent=error.message;}
}
byId('survey-refresh').onclick=loadSurvey;
byId('survey-export').onclick=()=>{
  const quote=value=>'"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const lines=[['Название песни','Ответов'],...surveyTracks.map(track=>[track.title,track.votes])];
  const csv='\uFEFF'+lines.map(row=>row.map(quote).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='likard-fm-opros.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
