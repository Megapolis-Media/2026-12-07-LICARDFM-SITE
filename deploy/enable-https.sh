#!/bin/bash
set -euo pipefail

domain=xn--80aikidk0a7a.xn--p1ai
public_ip=194.58.103.93
local_ip=192.168.0.141
project=/srv/licardfm
vhost=/etc/nginx/conf.d/licardfm.conf
certificate=/etc/letsencrypt/live/licardfm/fullchain.pem

exec 9>/run/lock/licardfm-https.lock
flock -n 9 || exit 0
test ! -f "$project/.https-ready" || exit 0

ipv4=$(dig +short +time=4 +tries=1 "$domain" A)
ipv6=$(dig +short +time=4 +tries=1 "$domain" AAAA)
if [[ $(printf '%s\n' "$ipv4" | awk '/^[0-9.]+$/' | sort -u) != "$public_ip" ]] ||
   [[ $(printf '%s\n' "$ipv6" | awk '/:/ {print}') ]]; then
    echo "Waiting for $domain to resolve exclusively to $public_ip."
    exit 0
fi

if ! openssl x509 -in "$certificate" -noout -checkend 86400 >/dev/null 2>&1; then
    certbot certonly --non-interactive --agree-tos --keep-until-expiring --webroot \
        --webroot-path /var/www/licardfm-acme --cert-name licardfm -d "$domain" \
        --deploy-hook /usr/local/sbin/licardfm-reload-nginx
fi

backup=$(mktemp /etc/nginx/conf.d/.licardfm-before-https.XXXXXX)
candidate=$(mktemp /etc/nginx/conf.d/.licardfm-https.XXXXXX)
trap 'rm -f -- "$backup" "$candidate"' EXIT
cp -p -- "$vhost" "$backup"
install -m 0644 "$project/nginx-https.conf" "$candidate"
mv -f -- "$candidate" "$vhost"
if nginx -t && systemctl reload nginx; then
    # The reload command returns before new workers start serving the certificate.
    for attempt in $(seq 1 12); do
        if health=$(curl --proto '=https' --resolve "$domain:443:$local_ip" -fsS \
            --connect-timeout 2 --max-time 5 "https://$domain/healthz") && [[ "$health" == ok ]]; then
            touch "$project/.https-ready"
            echo "HTTPS is live for $domain."
            exit 0
        fi
        sleep 1
    done
fi

echo "Could not verify the new HTTPS configuration for $domain; restoring HTTP vhost." >&2
mv -f -- "$backup" "$vhost"
nginx -t
systemctl reload nginx
exit 1
