# Byte Burger · Inteli Day 2026.2

Atividade mão na massa do Inteli Day (29/08/2026): cada estação constrói, no n8n, o backend agêntico da Teli, atendente virtual de uma hamburgueria fictícia. A interface é esta página, publicada no GitHub Pages.

## Telas

| Tela | URL | Para quem |
|---|---|---|
| App do cliente | `index.html?e=e07` | Visitante que escaneia o QR da estação 07 |
| Central da equipe | `equipe.html` | Equipe da estação (login com PIN) |
| Telão | `telao.html` | Projetor (tecla F para tela cheia) |
| QR codes | `qr.html` | Imprimir e colar nas mesas |

## Arquivos

- `teli-inicial.json` e `teli-gabarito.json`: workflows para importar no n8n (o inicial é o das equipes; o gabarito tem as três tools ligadas). `prompt_teli.md` é o system prompt; `gerar_workflows.py` gera os dois JSONs.
- `schema.sql`: tabelas, funções e políticas do Supabase. O seed (estações com PIN, cardápio, pedidos de exemplo) fica fora do repositório público porque contém os PINs.
- `slides-byte-burger.pptx` e `gerar_slides.js`: slides de abertura e fechamento. O guia impresso e o runbook também ficam fora daqui pelo mesmo motivo dos PINs.
- `supabase.js` e `qrcode.min.js`: bibliotecas copiadas localmente, sem dependência de CDN.

## Importar o workflow no n8n

No n8n: menu `...` do workflow → `Import from URL` → colar:

```
https://josercf.github.io/inteli-day-byte-burger/teli-inicial.json
```

Depois abrir o node `Modelo (OpenRouter)` e escolher a credencial OpenRouter da conta.

## Configuração

`config.js` tem a URL e a chave pública do Supabase, a lista de modelos e as missões. A chave é a `anon` (pública); o que protege as equipes é o PIN, validado dentro do banco.
