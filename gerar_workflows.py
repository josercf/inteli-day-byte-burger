#!/usr/bin/env python3
"""Gera os dois workflows do n8n (inicial e gabarito) a partir de uma única definição."""
import json, uuid, pathlib

BASE = pathlib.Path(__file__).parent
SUPABASE_URL = "https://vyvpuojzczgkslpaqmxx.supabase.co"
ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5dnB1b2p6Y3pna3NscGFxbXh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3NTExOTYsImV4cCI6MjEwMzMyNzE5Nn0.t3rtnURp3WFX0RqTaBNMEdjL7k79nUYiLsDj8q-nLQI"
PROMPT = (BASE / "prompt_teli.md").read_text(encoding="utf-8").strip()

WEBHOOK_ID = "byteburger-teli"

def node(name, type_, version, params, pos, **extra):
    n = {"parameters": params, "id": str(uuid.uuid5(uuid.NAMESPACE_URL, "byteburger/" + name)), "name": name,
         "type": type_, "typeVersion": version, "position": pos}
    n.update(extra)
    return n

def sticky(name, content, pos, w=420, h=200, color=4):
    return node(name, "n8n-nodes-base.stickyNote", 1, {"content": content, "width": w, "height": h, "color": color}, pos)

def workflow(nome, completo, modelo="openai/gpt-4o-mini"):
    nodes = [
        node("Chat Trigger", "@n8n/n8n-nodes-langchain.chatTrigger", 1.3,
             {"public": True, "mode": "webhook", "options": {"allowedOrigins": "*", "responseMode": "lastNode"}},
             [0, 300], webhookId=WEBHOOK_ID),
        node("Teli (AI Agent)", "@n8n/n8n-nodes-langchain.agent", 2.2,
             {"promptType": "auto", "options": {"systemMessage": "=" + PROMPT}}, [320, 300]),
        node("Modelo (OpenRouter)", "@n8n/n8n-nodes-langchain.lmChatOpenRouter", 1,
             {"model": modelo, "options": {}}, [200, 540]),
        node("Memória", "@n8n/n8n-nodes-langchain.memoryBufferWindow", 1.3,
             {"contextWindowLength": 10}, [380, 540]),
        node("ver_cardapio", "n8n-nodes-base.httpRequestTool", 4.2,
             {"toolDescription": "Lista o cardápio da Byte Burger: nome, descrição, preço, categoria e se é vegetariano. Use para qualquer pergunta sobre o que a loja vende.",
              "url": f"{SUPABASE_URL}/rest/v1/cardapio",
              "sendQuery": True,
              "queryParameters": {"parameters": [
                  {"name": "select", "value": "nome,descricao,preco,categoria,vegetariano"},
                  {"name": "disponivel", "value": "eq.true"},
                  {"name": "order", "value": "ordem"}]},
              "sendHeaders": True,
              "headerParameters": {"parameters": [{"name": "apikey", "value": ANON}]},
              "options": {}},
             [560, 540]),
        node("consultar_pedido", "n8n-nodes-base.httpRequestTool", 4.2,
             {"toolDescription": "Consulta um pedido pelo número e devolve status, itens, valor, horário e previsão de entrega. Use sempre que o cliente perguntar sobre um pedido.",
              "url": f"{SUPABASE_URL}/rest/v1/rpc/consultar_pedido" if completo else "",
              "sendQuery": True,
              "queryParameters": {"parameters": [
                  {"name": "numero", "value": "={{ $fromAI('numero', 'Número do pedido que o cliente quer consultar', 'number') }}"}]},
              "sendHeaders": True,
              "headerParameters": {"parameters": [{"name": "apikey", "value": ANON}]},
              "options": {}},
             [760, 540]),
    ]
    if completo:
        nodes.append(node("registrar_ocorrencia", "n8n-nodes-base.httpRequestTool", 4.2,
             {"toolDescription": "Registra uma reclamação ou ocorrência sobre um pedido e devolve um protocolo. Use quando o cliente quiser reclamar, relatar item errado, atraso ou pedir reembolso.",
              "method": "POST",
              "url": f"{SUPABASE_URL}/rest/v1/rpc/registrar_ocorrencia",
              "sendHeaders": True,
              "headerParameters": {"parameters": [{"name": "apikey", "value": ANON}, {"name": "Content-Type", "value": "application/json"}]},
              "sendBody": True,
              "specifyBody": "json",
              "jsonBody": "={{ JSON.stringify({ numero: $fromAI('numero', 'Número do pedido', 'number'), tipo: $fromAI('tipo', 'Tipo da ocorrência: atraso, item errado, item faltando, qualidade, reembolso ou outro', 'string'), descricao: $fromAI('descricao', 'Resumo em uma frase do que o cliente relatou', 'string') }) }}",
              "options": {}},
             [960, 540]))

    notas = [
        sticky("Nota 1", "## Byte Burger · Teli\n**1. Chat Trigger** recebe a mensagem do app.\n**2. AI Agent** é a Teli: o prompt dela está em *Options → System Message*.\n**3. Modelo** é o cérebro (troque o modelo aqui na Missão 4).\n**4. Memória** lembra a conversa.\n**5. Tools** são o que a Teli consegue fazer no mundo.", [-40, 20], 560, 260, 6),
        sticky("Nota 2", "## Missão 3\nA tool **consultar_pedido** está desconectada e sem URL.\n\n1. Abra o node e cole a URL:\n`" + SUPABASE_URL + "/rest/v1/rpc/consultar_pedido`\n2. Arraste a bolinha **Tool** do AI Agent até este node.\n3. Salve e pergunte no app: *cadê meu pedido?*", [700, 720], 460, 260, 3),
    ] if not completo else [
        sticky("Nota 1", "## Byte Burger · Teli (gabarito)\nWorkflow completo com as três tools ligadas. Use para demonstrar no telão e como plano B.", [-40, 60], 460, 160, 6),
    ]
    nodes += notas

    conn = {
        "Chat Trigger": {"main": [[{"node": "Teli (AI Agent)", "type": "main", "index": 0}]]},
        "Modelo (OpenRouter)": {"ai_languageModel": [[{"node": "Teli (AI Agent)", "type": "ai_languageModel", "index": 0}]]},
        "Memória": {"ai_memory": [[{"node": "Teli (AI Agent)", "type": "ai_memory", "index": 0}]]},
        "ver_cardapio": {"ai_tool": [[{"node": "Teli (AI Agent)", "type": "ai_tool", "index": 0}]]},
    }
    if completo:
        conn["consultar_pedido"] = {"ai_tool": [[{"node": "Teli (AI Agent)", "type": "ai_tool", "index": 0}]]}
        conn["registrar_ocorrencia"] = {"ai_tool": [[{"node": "Teli (AI Agent)", "type": "ai_tool", "index": 0}]]}

    return {
        "name": nome,
        "nodes": nodes,
        "connections": conn,
        "settings": {"executionOrder": "v1"},
        "active": False,
        "pinData": {},
        "versionId": str(uuid.uuid4()),
        "meta": {"instanceId": "byteburger"},
        "tags": []
    }

if __name__ == "__main__":
    (BASE / "teli-inicial.json").write_text(json.dumps(workflow("Teli · Byte Burger (inicial)", False), ensure_ascii=False, indent=2), encoding="utf-8")
    (BASE / "teli-gabarito.json").write_text(json.dumps(workflow("Teli · Byte Burger (gabarito)", True), ensure_ascii=False, indent=2), encoding="utf-8")
    print("ok")
