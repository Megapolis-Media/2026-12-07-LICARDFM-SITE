const endpoint = 'https://api-metrika.yandex.net/stat/v1/data';
const dayMs = 86400000;

function isoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function counts(row) {
  if (!Array.isArray(row) || row.length !== 3 || !row.every(n => Number.isFinite(n) && n >= 0)) {
    throw new Error('Invalid metric tuple');
  }
  const [users, visits, pageviews] = row;
  return { users, visits, pageviews };
}

function unavailable(reason, message) {
  return { available: false, reason, message };
}

// Period-level uniques must come from totals. A visitor can appear on several days.
export async function metrikaReport(env, counterId, from, to) {
  if (!/^[1-9]\d{0,15}$/.test(String(counterId ?? ''))) {
    return unavailable('counter', 'Укажите номер счётчика в разделе «Яндекс.Метрика».');
  }
  if (!env.METRIKA_TOKEN) {
    return unavailable('token', 'Для загрузки отчётов укажите серверный секрет METRIKA_TOKEN с правом metrika:read.');
  }
  if (!isoDate(from) || !isoDate(to) || from > to) {
    return unavailable('period', 'Проверьте даты начала и окончания отчёта.');
  }
  const days = (Date.parse(to) - Date.parse(from)) / dayMs + 1;
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    ids: String(counterId), date1: from, date2: to, timezone: '+03:00',
    dimensions: 'ym:s:date', sort: 'ym:s:date', limit: String(Math.min(days, 100000)),
    metrics: 'ym:s:users,ym:s:visits,ym:s:pageviews', accuracy: 'full',
  }).toString();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      headers: { Authorization: 'OAuth ' + env.METRIKA_TOKEN, Accept: 'application/json' },
      redirect: 'error', signal: controller.signal,
    });
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 401 || response.status === 403) {
        return unavailable('access', 'Проверьте срок действия токена и доступ его владельца к счётчику.');
      }
      if (response.status === 429) return unavailable('quota', 'Яндекс временно ограничил запросы. Попробуйте позже.');
      return unavailable('service', 'Яндекс не вернул отчёт за выбранный период.');
    }
    const report = await response.json();
    const daily = report.data.map(row => {
      const date = row.dimensions[0]?.name;
      if (!isoDate(date) || date < from || date > to) throw new Error('Invalid report date');
      return { date, ...counts(row.metrics) };
    });
    return {
      available: true, ...counts(report.totals), daily, sampled: report.sampled === true,
      sampleShare: Number.isFinite(report.sample_share) ? report.sample_share : null,
      dataLagSeconds: Number.isFinite(report.data_lag) ? report.data_lag : null,
    };
  } catch {
    return unavailable('unavailable', 'Не удалось получить данные Яндекса. Попробуйте обновить отчёт позже.');
  } finally {
    clearTimeout(timer);
  }
}
