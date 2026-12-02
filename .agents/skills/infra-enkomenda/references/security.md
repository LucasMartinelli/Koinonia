
# Segurança — Enkomenda

## Firewall (UFW)

| Porta   | Serviço | Acesso  |
| ------- | ------- | ------- |
| 22/tcp  | SSH     | Público |
| 80      | HTTP    | Público |
| 443/tcp | HTTPS   | Público |

```bash
ufw status verbose
ufw deny from 1.2.3.4      # Bloquear IP
ufw delete deny from 1.2.3.4  # Liberar IP
```

## WAF (ModSecurity + OWASP CRS)

O WAF agora vive no repositório `nortelli-solucoes/vps-gateway`.

**Status**: SecRuleEngine On | Paranoia Level: 1

**Regras ativas**: SQL Injection, XSS, LFI/RFI, RCE, Scanner Detection

```bash
# Ver bloqueios
docker exec vps-gateway-nginx tail -100 /var/log/nginx/modsecurity_audit.log

# Buscar IP
docker exec vps-gateway-nginx grep "1.2.3.4" /var/log/nginx/modsecurity_audit.log
```

**Config**: `vps-gateway/nginx/modsecurity.conf`

## Fail2ban

O fail2ban vive no repositório `nortelli-solucoes/vps-gateway`.

**3 jails ativas:**

| Jail             | maxretry | bantime | Descrição          |
| ---------------- | -------- | ------- | ------------------ |
| nginx-malicious  | 3        | 24h     | SQL injection, XSS |
| nginx-rate-limit | 10       | 1h      | Muitos 429         |
| nginx-404        | 20       | 30min   | Scanning           |

```bash
# Status das jails
docker exec vps-gateway-fail2ban fail2ban-client status

# IPs banidos
docker exec vps-gateway-fail2ban fail2ban-client status nginx-malicious

# Desbanir IP
docker exec vps-gateway-fail2ban fail2ban-client set nginx-malicious unbanip 1.2.3.4
```

**Whitelist**: Editar `vps-gateway/fail2ban/jail.local`:

```ini
[DEFAULT]
ignoreip = 127.0.0.1/8 ::1 192.168.1.0/24
```

## Fail2ban vs ModSecurity

| Aspecto | Fail2ban             | ModSecurity                |
| ------- | -------------------- | -------------------------- |
| Tipo    | IP-based blocking    | Request-level filtering    |
| Tempo   | Pós-ataque (reativo) | Em tempo real (preventivo) |

**Use AMBOS!** Requisição → ModSecurity (bloqueia ataque) → API. Se persistir, Fail2ban bane o IP.

## SSL/TLS

- **Tipo**: Cloudflare Origin Certificate
- **Validade**: Até 2041
- **Modo**: Cloudflare Full

**Headers de segurança** (nginx no vps-gateway): HSTS, X-Frame-Options, X-Content-Type-Options, CSP

## ⚠️ Regras Críticas

- **NUNCA** desabilitar ModSecurity sem confirmação
- **NUNCA** alterar jails do fail2ban sem backup
- **CUIDADO** ao desbanir IPs — pode ser ataque real
- IPs reais vêm do header `CF-Connecting-IP` (Cloudflare na frente)
