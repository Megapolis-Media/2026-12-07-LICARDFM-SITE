# Продакшен ЛИКАРД FM

Соберите Docker-образ из одобренного SHA ветки master. Например, `docker build --build-arg REVISION=<sha> -t licardfm:<sha> .`. Compose использует `LIKARD_IMAGE=licardfm:<sha>`. Прокси подключается к `127.0.0.1:18184`.

На сервере храните данные в `/srv/licardfm/data` с владельцем `1000:1000`. Приложение применяет миграции по одному разу, сохраняет SQLite, аудиофайлы и незавершённые загрузки в этом каталоге. При резервном копировании SQLite используйте согласованный снимок базы. Сгенерируйте пароль редакторской в `/srv/licardfm/secrets/admin-password` с владельцем `1000:1000` и правами `0400`. Сохраните этот файл при переустановке, так как он также используется для шифрования настроенного токена Метрики.

Храните proxy и HTTPS-конфигурацию в `/srv/licardfm`. Установите HTTP-конфигурацию как `/etc/nginx/conf.d/licardfm.conf` и подготовьте ACME webroot `/var/www/licardfm-acme`. Пока сертификат не выпущен, HTTP обслуживает публичное чтение. Редакторская и запросы записи открываются через HTTPS.

Установите shell-скрипты как `/usr/local/sbin/licardfm-enable-https` и `/usr/local/sbin/licardfm-reload-nginx`. Таймер `licardfm-https.timer` периодически сверяет DNS с `194.58.103.93`. После переключения A-записи Certbot выпускает сертификат, Nginx включает HTTPS, а таймер пропускает дальнейшие проверки до ручного снятия метки `.https-ready`. Сертификат продлевается общей службой Certbot.

## Поддержка Megapolis Websites

Для активации положите отдельный ключ ЛИКАРД FM в принадлежащий root файл `/srv/licardfm/secrets/support.env` с правами `0600` в формате `SUPPORT_API_KEY=...`. Canonical origin берётся из `LIKARD_ORIGIN`; `SUPPORT_API_URL` по умолчанию указывает на `https://help.megapolis.media/websites`. Развёртывание без этого файла работает с отключённой кнопкой поддержки.

После выкладки и проверки HTTPS выполните `docker compose exec -T web node scripts/register-support.mjs` из каталога выкладки. Команда идемпотентна и подтверждает публичный мост `/.well-known/support-bridge.json`. Успешный код выхода требует статуса `healthy` и времени `verifiedAt`. Обновлённый Compose должен быть установлен вместе с новой версией приложения.
