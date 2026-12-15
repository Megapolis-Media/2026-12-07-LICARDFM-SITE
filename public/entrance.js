const entrance = document.querySelector('#entrance');
const form = entrance.querySelector('form');
const password = form.querySelector('input');
const submit = form.querySelector('button');
const status = form.querySelector('[role="alert"]');

entrance.addEventListener('cancel', event => event.preventDefault());
entrance.showModal();
password.addEventListener('input', () => {
  status.textContent = '';
  password.removeAttribute('aria-invalid');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  password.readOnly = true;
  submit.textContent = 'Проверяем…';
  status.textContent = '';
  let verified = false;
  try {
    const response = await fetch('/api/entrance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password.value.trim() }),
      signal: AbortSignal.timeout?.(12000),
    });
    if (response.status === 403) {
      status.textContent = 'Пароль не подошёл. Попробуйте ещё раз.';
      password.setAttribute('aria-invalid', 'true');
      return;
    }
    if (!response.ok || !(await response.json()).ok) throw new Error();
    verified = true;
    password.value = '';
    password.blur();
    submit.textContent = 'Открываем занавес…';
    window.scrollTo(0, 0);
    await import('./app.js');
    entrance.close();
    entrance.remove();
    void import('./support-init.js');
  } catch {
    status.textContent = verified
      ? 'Не удалось загрузить сцену. Обновите страницу.'
      : 'Не удалось проверить пароль. Попробуйте ещё раз.';
  } finally {
    if (!verified) {
      submit.disabled = false;
      password.readOnly = false;
      submit.textContent = 'Войти';
      password.focus();
      password.select();
    }
  }
});
