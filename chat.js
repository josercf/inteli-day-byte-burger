// Funções compartilhadas: Supabase, envio ao n8n e registro de mensagens.
(function () {
  const cfg = window.BB;
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON, {
    realtime: { params: { eventsPerSecond: 20 } }
  });

  function rid() { return Math.random().toString(36).slice(2, 10); }

  // Classifica a URL do Chat Trigger antes de qualquer chamada.
  function checarUrl(url) {
    const u = (url || "").trim();
    if (!u) return { ok: false, motivo: "Cole a URL do chat que aparece no node Chat Trigger." };
    if (!/^https?:\/\//i.test(u)) return { ok: false, motivo: "A URL precisa começar com https://" };
    if (u.includes("/webhook-test/")) return { ok: false, motivo: "Essa é a URL de teste (/webhook-test/). Ela só responde uma vez e com o editor aberto. Use a URL de produção (/webhook/) com o workflow ativado." };
    if (!u.includes("/webhook/")) return { ok: false, motivo: "Não parece uma URL de webhook do n8n. Ela contém /webhook/ e termina em /chat." };
    if (!/\/chat\/?$/.test(u)) return { ok: true, aviso: "A URL do Chat Trigger normalmente termina em /chat. Confira se copiou a URL do node certo." };
    return { ok: true };
  }

  // Envia uma mensagem ao Chat Trigger (modo Embedded Chat) e devolve a resposta.
  async function enviarParaTeli(webhookUrl, { sessionId, texto, metadata }) {
    const t0 = performance.now();
    let resp;
    try {
      resp = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sendMessage", sessionId, chatInput: texto, metadata: metadata || {} })
      });
    } catch (e) {
      throw new Error("Não consegui chegar no n8n. Confira a URL, se o workflow está ativado e se a opção 'Make Chat Publicly Available' está ligada no Chat Trigger.");
    }
    const latencia = Math.round(performance.now() - t0);
    const bruto = await resp.text();
    if (resp.status === 404) {
      throw new Error("O n8n respondeu 404: esse webhook não está registrado. Quase sempre é o workflow desativado (botão Active no canto superior direito) ou a URL de teste no lugar da de produção.");
    }
    if (resp.status === 401 || resp.status === 403) {
      throw new Error("O n8n recusou a chamada (" + resp.status + "). No Chat Trigger, deixe Authentication em 'None'.");
    }
    if (resp.status >= 500) {
      throw new Error("O workflow falhou no n8n (" + resp.status + "). Abra a execução no n8n e veja o node em vermelho. Costuma ser credencial do modelo ou a tool com URL errada.");
    }
    if (!resp.ok) {
      throw new Error("O n8n respondeu " + resp.status + ": " + bruto.slice(0, 200));
    }
    let saida = "";
    try {
      const j = JSON.parse(bruto);
      saida = j.output ?? j.text ?? j.message ?? j.resposta ?? (Array.isArray(j) && j[0] && (j[0].output ?? j[0].text)) ?? "";
      if (!saida && typeof j === "object") saida = JSON.stringify(j);
    } catch (_) {
      saida = bruto;
    }
    saida = (saida || "").toString().trim();
    if (!saida) {
      throw new Error("O n8n respondeu, mas sem texto. No Chat Trigger, use 'Respond: When Last Node Finishes' e deixe o AI Agent como último node.");
    }
    return { texto: saida, latencia };
  }

  async function logMensagem(reg) {
    try {
      const { error } = await sb.from("mensagens").insert(reg);
      if (error) console.warn("log falhou", error);
    } catch (e) { console.warn("log falhou", e); }
  }

  async function carregarEquipe(slug) {
    const { data, error } = await sb.from("equipes_publicas").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data;
  }

  function formatarModelo(m) {
    if (!m) return "";
    return m.split("/").pop();
  }

  function brl(v) { return "R$ " + Number(v).toFixed(2).replace(".", ","); }

  function toast(txt, ms) {
    const el = document.createElement("div");
    el.className = "toast fade"; el.textContent = txt;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms || 2600);
  }

  window.BBchat = { sb, rid, checarUrl, enviarParaTeli, logMensagem, carregarEquipe, formatarModelo, brl, toast };
})();
