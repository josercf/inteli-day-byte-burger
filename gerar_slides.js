// Slides do Inteli Day · Byte Burger (paleta Graduação, modo escuro, clean, com grafismos)
const pptxgen = require("pptxgenjs");
const T = require("/root/.claude/skills/synced/inteli-pptx/scripts/inteli-pptx-template.js");

const palette = T.PALETTES.graduacao;
const theme = T.getTheme(palette, "escuro");
const G = true;
const BASE = process.argv[2] || "https://josercf.github.io/inteli-day-byte-burger/";

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "Inteli";
pres.title = "Byte Burger · Inteli Day 2026.2";

function bigNumbers(title, items) {
  const s = pres.addSlide(); s.background = { color: theme.slideBg }; T.addLogo(s, theme);
  s.addText(title, { x: 0.6, y: 0.35, w: 8.0, h: 0.55, fontSize: 22, fontFace: "Arial", color: theme.titleColor, bold: true, margin: 0 });
  s.addShape("rect", { x: 0.6, y: 0.92, w: 2.5, h: 0.03, fill: { color: theme.accentColor } });
  const w = 8.8 / items.length;
  items.forEach((it, i) => {
    const x = 0.6 + i * w;
    s.addText(it.n, { x, y: 1.5, w: w - 0.2, h: 1.2, fontSize: 44, fontFace: "Arial", color: it.color || theme.accentColor, bold: true, margin: 0, valign: "bottom" });
    s.addText(it.t, { x, y: 2.75, w: w - 0.3, h: 1.2, fontSize: 13, fontFace: "Arial", color: theme.bodyColor, valign: "top", lineSpacingMultiple: 1.25 });
  });
  s.addText("Números fictícios da Byte Burger, uma hamburgueria que só existe hoje, aqui.", { x: 0.6, y: 4.5, w: 8.8, h: 0.4, fontSize: 10, fontFace: "Arial", color: theme.subtitleColor, italic: true });
  T.addFooter(s, theme, "Inteli Day · Byte Burger");
  return s;
}

function flow(title, boxes, caption) {
  const s = pres.addSlide(); s.background = { color: theme.slideBg }; T.addLogo(s, theme);
  s.addText(title, { x: 0.6, y: 0.35, w: 8.0, h: 0.55, fontSize: 22, fontFace: "Arial", color: theme.titleColor, bold: true, margin: 0 });
  s.addShape("rect", { x: 0.6, y: 0.92, w: 2.5, h: 0.03, fill: { color: theme.accentColor } });
  const n = boxes.length, gap = 0.35, w = (8.8 - gap * (n - 1)) / n;
  boxes.forEach((b, i) => {
    const x = 0.6 + i * (w + gap);
    s.addShape("rect", { x, y: 1.6, w, h: 1.9, fill: { color: theme.cardBg }, line: { color: b.line || theme.secondaryColor, width: 1.5 } });
    s.addText(b.label, { x: x + 0.15, y: 1.7, w: w - 0.3, h: 0.35, fontSize: 10, fontFace: "Arial", color: b.labelColor || theme.accentColor, bold: true, margin: 0 });
    s.addText(b.title, { x: x + 0.15, y: 2.05, w: w - 0.3, h: 0.5, fontSize: 14, fontFace: "Arial", color: "FFFFFF", bold: true, margin: 0 });
    s.addText(b.body, { x: x + 0.15, y: 2.55, w: w - 0.3, h: 0.9, fontSize: 10, fontFace: "Arial", color: theme.cardText, valign: "top", lineSpacingMultiple: 1.2 });
    if (i < n - 1) s.addText("→", { x: x + w - 0.05, y: 2.2, w: gap + 0.1, h: 0.5, fontSize: 20, fontFace: "Arial", color: theme.secondaryColor, align: "center", margin: 0 });
  });
  if (caption) s.addText(caption, { x: 0.6, y: 3.8, w: 8.8, h: 0.9, fontSize: 12, fontFace: "Arial", color: theme.bodyColor, lineSpacingMultiple: 1.3 });
  T.addFooter(s, theme, "Inteli Day · Byte Burger");
  return s;
}

function urlSlide(title, lines) {
  const s = pres.addSlide(); s.background = { color: theme.slideBg }; T.addLogo(s, theme);
  s.addShape("rect", { x: 0.5, y: 1.0, w: 0.06, h: 1.2, fill: { color: theme.accentColor } });
  s.addText(title, { x: 0.8, y: 0.8, w: 8.5, h: 1.5, fontSize: 30, fontFace: "Arial", color: theme.titleColor, bold: true, valign: "middle", margin: 0 });
  lines.forEach((l, i) => {
    const y = 2.6 + i * 0.85;
    s.addText(l.k, { x: 0.8, y, w: 2.6, h: 0.6, fontSize: 12, fontFace: "Arial", color: theme.subtitleColor, valign: "middle", margin: 0 });
    s.addShape("rect", { x: 3.4, y: y + 0.05, w: 6.0, h: 0.5, fill: { color: theme.cardBg } });
    s.addText(l.v, { x: 3.5, y: y + 0.05, w: 5.8, h: 0.5, fontSize: 13, fontFace: "Courier New", color: "FFFFFF", bold: true, valign: "middle", margin: 0 });
  });
  return s;
}

function steps(title, items) {
  const s = pres.addSlide(); s.background = { color: theme.slideBg }; T.addLogo(s, theme);
  s.addText(title, { x: 0.6, y: 0.35, w: 8.0, h: 0.55, fontSize: 22, fontFace: "Arial", color: theme.titleColor, bold: true, margin: 0 });
  s.addShape("rect", { x: 0.6, y: 0.92, w: 2.5, h: 0.03, fill: { color: theme.accentColor } });
  items.forEach((item, i) => {
    const y = 1.2 + i * 0.76;
    s.addShape("ellipse", { x: 0.8, y: y + 0.05, w: 0.45, h: 0.45, line: { color: theme.accentColor, width: 1.5 }, fill: { color: theme.slideBg } });
    s.addText(String(i + 1), { x: 0.8, y: y + 0.05, w: 0.45, h: 0.45, fontSize: 14, fontFace: "Arial", color: theme.accentColor, align: "center", valign: "middle", margin: 0 });
    s.addText(item, { x: 1.45, y, w: 7.8, h: 0.55, fontSize: 12, fontFace: "Arial", color: theme.bodyColor, valign: "middle", lineSpacingMultiple: 1.2 });
  });
  T.addFooter(s, theme, "Inteli Day · Byte Burger");
  return s;
}

// ---------- Abertura ----------
T.makeCover(pres, theme, "BYTE BURGER:\nTRAGA A TELI\nÀ VIDA", "Inteli Day · 29 ago 2026 · Agentes de IA no n8n", G);

bigNumbers("Sexta à noite na Byte Burger", [
  { n: "312", t: "pedidos entre 19h e 21h", color: theme.secondaryColor },
  { n: "61%", t: "das mensagens no chat são \"cadê meu pedido?\"" },
  { n: "1", t: "atendente humana para tudo isso", color: theme.tertiaryColor },
]);

T.makeCards(pres, theme, "Chatbot ou agente? A diferença está numa pergunta", [
  { label: "CHATBOT", body: "Cliente: \"cadê meu pedido 901?\"\n\nChatbot: \"Seu pedido está a caminho! Bom apetite!\"\n\nEle não olhou nada. Só completou a frase mais provável." },
  { label: "AGENTE", labelColor: theme.tertiaryColor, body: "Cliente: \"cadê meu pedido 901?\"\n\nAgente: decide consultar o sistema → chama consultar_pedido(901) → lê \"atrasado, 52 min\" → pede desculpas e dá a previsão real.\n\nA diferença é a tool." },
], { hasGrafismos: G });

flow("Os 5 blocos de um agente (é o que está no seu n8n)", [
  { label: "1", title: "Gatilho", body: "Chat Trigger. A porta por onde a mensagem entra." },
  { label: "2", title: "Agente", body: "AI Agent. Lê o prompt e decide o que fazer." },
  { label: "3", title: "Modelo", body: "OpenRouter. O LLM que está pensando. Troca com um clique." },
  { label: "4", title: "Memória", body: "Lembra as últimas mensagens da conversa." },
  { label: "5", title: "Tools", body: "O que o agente consegue fazer no mundo: consultar pedido, ver cardápio." , line: theme.tertiaryColor },
], "Hoje vocês não vão programar o modelo. Vão dar a ele um papel, regras e ferramentas, e ver o que acontece.");

flow("Quando alguém escaneia o QR da sua mesa", [
  { label: "CLIENTE", title: "App Byte Burger", body: "Escolhe o lanche, recebe um número de pedido e fala com a Teli." },
  { label: "SUA ESTAÇÃO", title: "n8n", body: "A mensagem chega no Chat Trigger. A Teli decide, consulta e responde.", line: theme.tertiaryColor },
  { label: "BANCO", title: "Pedidos reais", body: "Os pedidos do app ficam num banco. A tool consultar_pedido lê de lá." },
  { label: "TELÃO", title: "Ao vivo", body: "Toda conversa de toda estação aparece aqui na frente." },
], "Cada estação tem a sua Teli. O app é o mesmo para todos; o que muda é a URL do webhook que vocês colam na Central.");

T.makeTable(pres, theme, "A próxima hora", [
  ["10h00", "O case", "Esta apresentação"],
  ["10h05", "Conceitos e Missão 1", "Os 5 blocos no telão enquanto vocês ativam o workflow e conectam a Teli"],
  ["10h20", "Missões 2 a 5", "Personalidade, sistema de pedidos, comparação de modelos, bônus"],
  ["10h35", "Troca de clientes", "Escaneie o QR da mesa vizinha e tente quebrar a Teli deles"],
  ["10h40", "Fechamento", "Telão, o que quebrou, o que aprendemos"],
], { headers: ["Hora", "Bloco", "O que acontece"], colW: [1.0, 2.4, 5.4], hasGrafismos: G });

steps("As 5 missões (estão na folha da mesa)", [
  "Conectar a Teli: ativar o workflow, copiar a Chat URL, colar na Central, testar \"oi\".",
  "Dar personalidade: mexer no prompt (nome, tom, três regras da casa).",
  "Ligar o sistema de pedidos: conectar a tool consultar_pedido e perguntar \"cadê meu pedido?\".",
  "Trocar o modelo e comparar: mesmas perguntas, outro cérebro. Anote o que muda.",
  "Bônus: criar a tool de reclamação e receber um protocolo.",
]);

T.makeBullets(pres, theme, "Regras do jogo", [
  "O PIN da estação está na folha. A Central só aceita a sua URL com ele.",
  "Copie sempre a URL de produção (/webhook/). A de teste (/webhook-test/) responde uma vez e some.",
  "Mexeu no n8n? Salve (Ctrl+S). O workflow ativo usa a última versão salva.",
  "Deu erro? O verso da folha tem os sete erros mais comuns. Depois, chame um monitor.",
  "Não existe resposta certa para o prompt. Existe a Teli que vocês quiserem.",
], { hasGrafismos: G });

urlSlide("Mãos à obra", [
  { k: "Central da equipe", v: BASE + "equipe.html" },
  { k: "App do cliente", v: BASE + "?e=SUA-ESTAÇÃO" },
  { k: "n8n", v: "já aberto no notebook" },
]);

// ---------- Fechamento ----------
T.makeSection(pres, theme, "O que o telão viu", G);

T.makeCards(pres, theme, "Para discutir agora", [
  { label: "O QUE A TELI FEZ SOZINHA?", body: "Onde ela acertou sem ninguém programar a resposta? O que no prompt fez diferença?" },
  { label: "ONDE ELA ERROU?", labelColor: theme.secondaryColor, body: "Inventou status? Ignorou a tool? Quebrou uma regra da casa? Por que isso acontece?" },
  { label: "O QUE MUDOU ENTRE MODELOS?", labelColor: theme.tertiaryColor, body: "Mesmo prompt, mesmas tools, resultados diferentes. O que isso diz sobre escolher modelo?" },
], { hasGrafismos: G });

T.makeTable(pres, theme, "Quatro cérebros, um mesmo prompt", [
  ["openai/gpt-4o-mini", "Usa a tool quase sempre", "Rápido, obediente, sem graça"],
  ["google/gemini-2.5-flash", "Usa, às vezes fala demais", "Bom português, barato"],
  ["anthropic/claude-haiku-4.5", "Usa e explica bem", "Tom de voz mais natural"],
  ["meta-llama/llama-3.1-8b", "Costuma ignorar a tool", "Inventa. É o exemplo do que não fazer"],
], { headers: ["Modelo", "Com a tool consultar_pedido", "O que se nota"], colW: [2.8, 3.0, 3.0], hasGrafismos: G });

T.makeBullets(pres, theme, "O que levar para casa", [
  "Agente = modelo + papel + regras + ferramentas. O modelo é só uma das quatro peças.",
  "O prompt é produto: três regras bem escritas mudaram o comportamento da Teli mais do que trocar de modelo.",
  "Sem tool, o modelo completa frases. Com tool, ele consulta a realidade. Confie no segundo.",
  "Modelos diferentes erram de jeitos diferentes. Testar com o mesmo roteiro é o único jeito de saber.",
  "Tudo isso vocês fizeram em 20 minutos sem escrever código. Imagina com um semestre.",
], { hasGrafismos: G });

T.makeEnd(pres, theme);

pres.writeFile({ fileName: process.argv[3] || "slides-byte-burger.pptx" }).then(f => console.log("ok", f));
