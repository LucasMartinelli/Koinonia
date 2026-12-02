

# Infraestrutura Cloud — Enkomenda

## Arquitetura

- **Cloudflare Pages**: hospeda frontends (landing, admin, backoffice, onlinemenu, onlineorders)
- **Cloudflare Proxy**: roteia `api.` para VPS (147.79.111.118)
- **Tailscale VPN**: acesso interno a serviços admin (100.102.157.66)

## Cloudflare Pages — Projetos

| Projeto                 | Branch | Subdomínio                 | App              |
| ----------------------- | ------ | -------------------------- | ---------------- |
| `enkomenda-landingpage` | main   | `enkomenda.com.br`, `www.` | Landing          |
| `enkomenda`             | main   | `app.enkomenda.com.br`     | Admin            |
| `enkomenda-backoffice`  | main   | `admin.enkomenda.com.br`   | Backoffice       |
| `enkomenda-onlinemenu`  | main   | `menu.enkomenda.com.br`    | Cardápio público |

**Deploy**: Push para `main` → build automático

## DNS — enkomenda.com.br

### Registros Públicos (Proxied)

| Tipo  | Nome    | Destino                           | Uso        |
| ----- | ------- | --------------------------------- | ---------- |
| CNAME | `@`     | `enkomenda-landingpage.pages.dev` | Landing    |
| CNAME | `www`   | `enkomenda-landingpage.pages.dev` | Landing    |
| CNAME | `app`   | `enkomenda.pages.dev`             | Admin      |
| CNAME | `admin` | `enkomenda-backoffice.pages.dev`  | Backoffice |
| A     | `api`   | `147.79.111.118`                  | API Go     |

### Registros Internos (Via Tailscale — NÃO proxied)

| Tipo | Nome       | Destino          | Uso       |
| ---- | ---------- | ---------------- | --------- |
| A    | `helpdesk` | `100.102.157.66` | FreeScout |

## Tailscale (VPN)

| Info   | Valor            |
| ------ | ---------------- |
| IP VPS | `100.102.157.66` |

**Serviços acessíveis:**

- https://helpdesk.enkomenda.com.br (FreeScout)

```bash
tailscale status | grep enkomenda
```

## Deploy Manual (Wrangler)

```bash
npm install -g wrangler
wrangler login

# Landing
cd projects/landingpage && npm run build
wrangler pages deploy out --project-name=enkomenda-landingpage

# Admin
cd projects/admin && npm run build
wrangler pages deploy dist/admin/browser --project-name=enkomenda

# Backoffice
cd projects/backoffice && npm run build
wrangler pages deploy dist/backoffice/browser --project-name=enkomenda-backoffice
```

## ⚠️ Regras Críticas

- **NUNCA** alterar configurações SSL/TLS sem confirmação
- **NUNCA** remover registros DNS sem backup
- Alterações DNS levam até 5 min para propagar
- Registros com proxy (☁️ laranja) passam pela Cloudflare
- IPs `100.x.x.x` são Tailscale (não acessíveis externamente)
