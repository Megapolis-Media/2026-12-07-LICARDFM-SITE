import { configureSupport, supportOptions } from './support.mjs';

try {
  const bridge = configureSupport(supportOptions(process.env));
  if (!bridge) throw new Error('Missing support configuration');
  const { domain } = await bridge.register();
  if (domain?.status !== 'healthy' || !domain.verifiedAt) {
    console.error('Платформа приняла регистрацию, но HTTPS-мост пока не подтверждён.');
    process.exitCode = 1;
  } else {
    console.log('Домен ЛИКАРД FM подтверждён в Megapolis Support.');
  }
} catch {
  console.error('Не удалось зарегистрировать ЛИКАРД FM. Проверьте конфигурацию и доступность платформы.');
  process.exitCode = 1;
}
