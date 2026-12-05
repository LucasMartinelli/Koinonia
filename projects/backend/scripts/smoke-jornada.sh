#!/usr/bin/env bash
# Smoke da jornada da Fase 1 contra o ambiente Compose (ou qualquer API com provedor dev).
# Uso: ./scripts/smoke-jornada.sh [base_url]   — padrão http://localhost:18080
# Roteiro: secretaria cadastra -> líder cria e publica escala -> membro confirma
# (duas vezes, provando idempotência) -> indicador zera pendências.
set -euo pipefail

BASE="${1:-http://localhost:18080}/api/v1"
SEDE="00000000-0000-0000-0000-000000000101"
GRUPO="00000000-0000-0000-0000-000000000701"
PARTICIPACAO_MEMBRO="00000000-0000-0000-0000-000000000802"

passo() { echo "== $1"; }
falhar() { echo "FALHA: $1" >&2; exit 1; }

auth_secretaria=(-H "Authorization: Bearer dev:secretaria::mfa" -H "Content-Type: application/json")
auth_lider=(-H "Authorization: Bearer dev:lider" -H "Content-Type: application/json")
auth_membro=(-H "Authorization: Bearer dev:membro" -H "Content-Type: application/json")

passo "1. secretaria cadastra pessoa"
resp=$(curl -sS -o /tmp/smoke-pessoa.json -w "%{http_code}" -X POST "$BASE/pessoas" "${auth_secretaria[@]}" \
  -d "{\"unidadeId\":\"$SEDE\",\"nome\":\"Smoke Teste Fictício\",\"categoria\":\"MEMBRO\",\"inicioVigencia\":\"2024-01-15\"}")
[ "$resp" = "201" ] || falhar "cadastro de pessoa retornou $resp: $(cat /tmp/smoke-pessoa.json)"

passo "2. líder cria escala com o membro fixture"
inicio=$(date -u -v+2d +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -d "+2 days" +"%Y-%m-%dT%H:%M:%SZ")
resp=$(curl -sS -o /tmp/smoke-escala.json -w "%{http_code}" -X POST "$BASE/escalas" "${auth_lider[@]}" \
  -d "{\"grupoId\":\"$GRUPO\",\"titulo\":\"Escala Smoke Fictícia\",\"inicioEm\":\"$inicio\",\"atribuicoes\":[{\"participacaoId\":\"$PARTICIPACAO_MEMBRO\",\"funcao\":\"APOIO\"}]}")
[ "$resp" = "201" ] || falhar "criação de escala retornou $resp: $(cat /tmp/smoke-escala.json)"
escala=$(python3 -c "import json;print(json.load(open('/tmp/smoke-escala.json'))['id'])")
atribuicao=$(python3 -c "import json;print(json.load(open('/tmp/smoke-escala.json'))['atribuicoes'][0]['id'])")

passo "3. líder publica a escala"
resp=$(curl -sS -o /dev/null -w "%{http_code}" -X POST "$BASE/escalas/$escala/publicar" "${auth_lider[@]}")
[ "$resp" = "200" ] || falhar "publicação retornou $resp"

passo "4. membro confirma — primeira vez"
resp=$(curl -sS -o /tmp/smoke-resp1.json -w "%{http_code}" -X PUT "$BASE/escalas/$escala/atribuicoes/$atribuicao/resposta" "${auth_membro[@]}" \
  -d '{"resposta":"CONFIRMADA"}')
[ "$resp" = "200" ] || falhar "confirmação retornou $resp"
python3 -c "import json,sys;d=json.load(open('/tmp/smoke-resp1.json'));sys.exit(0 if d.get('registrada')==True else 1)" || falhar "primeira confirmação deveria registrar"

passo "5. membro repete a confirmação (retry) — idempotente"
curl -sS -o /tmp/smoke-resp2.json -X PUT "$BASE/escalas/$escala/atribuicoes/$atribuicao/resposta" "${auth_membro[@]}" \
  -d '{"resposta":"CONFIRMADA"}' > /dev/null
python3 -c "import json,sys;d=json.load(open('/tmp/smoke-resp2.json'));sys.exit(0 if d.get('registrada')==False and d.get('resposta')=='CONFIRMADA' else 1)" \
  || falhar "repetição deveria ser no-op com registrada=false"

passo "6. membro tenta mudar para RECUSADA — conflito"
resp=$(curl -sS -o /dev/null -w "%{http_code}" -X PUT "$BASE/escalas/$escala/atribuicoes/$atribuicao/resposta" "${auth_membro[@]}" \
  -d '{"resposta":"RECUSADA"}')
[ "$resp" = "409" ] || falhar "mudança de resposta deveria ser 409, retornou $resp"

passo "7. indicador sem pendências confirmadas abertas"
curl -sS "$BASE/unidades/$SEDE/indicadores/pendencias-escala" "${auth_lider[@]}" -o /tmp/smoke-indicador.json
python3 -c "
import json,sys
d=json.load(open('/tmp/smoke-indicador.json'))
sys.exit(0 if d.get('atribuicoesConfirmadas',0) >= 1 else 1)" || falhar "indicador deveria ter ao menos 1 confirmada"

passo "8. líder não acessa grupos da igreja norte (isolamento)"
resp=$(curl -sS -o /dev/null -w "%{http_code}" "$BASE/unidades/00000000-0000-0000-0000-000000000102/grupos" "${auth_lider[@]}")
[ "$resp" = "403" ] || falhar "isolamento deveria ser 403, retornou $resp"

echo "SMOKE OK — jornada completa verificada em $BASE"
