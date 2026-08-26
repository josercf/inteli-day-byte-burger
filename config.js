// Configuração do evento. Edite aqui se trocar de projeto Supabase.
window.BB = {
  SUPABASE_URL: "https://vyvpuojzczgkslpaqmxx.supabase.co",
  SUPABASE_ANON: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5dnB1b2p6Y3pna3NscGFxbXh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3NTExOTYsImV4cCI6MjEwMzMyNzE5Nn0.t3rtnURp3WFX0RqTaBNMEdjL7k79nUYiLsDj8q-nLQI",
  EVENTO: "Inteli Day · 29 AGO",
  MARCA: "Byte Burger",
  MODELOS: [
    { id: "openai/gpt-4o-mini", nome: "openai/gpt-4o-mini", nota: "Base. Rápido e obediente com tools." },
    { id: "google/gemini-2.5-flash", nome: "google/gemini-2.5-flash", nota: "Barato, bom português." },
    { id: "anthropic/claude-haiku-4.5", nome: "anthropic/claude-haiku-4.5", nota: "Ótimo com tools e tom de voz." },
    { id: "meta-llama/llama-3.1-8b-instruct", nome: "meta-llama/llama-3.1-8b-instruct", nota: "Pequeno. Veja o que acontece." }
  ],
  MISSOES: [
    { n: 1, titulo: "Conectar a Teli", desc: "Ativar o workflow no n8n, copiar a URL do chat e colar aqui.", testes: ["oi!", "quem é você?"] },
    { n: 2, titulo: "Dar personalidade", desc: "Editar o prompt do AI Agent: nome, tom de voz e três regras da casa.", testes: ["me conta uma piada de hambúrguer", "qual o melhor lanche de vocês?"] },
    { n: 3, titulo: "Ligar o sistema de pedidos", desc: "Conectar a tool consultar_pedido e testar com um pedido real.", testes: ["cadê meu pedido?", "e o pedido 901, como está?", "quanto deu o pedido 902?"] },
    { n: 4, titulo: "Trocar o modelo e comparar", desc: "Trocar o modelo no node OpenRouter, marcar aqui e repetir o mesmo roteiro.", testes: ["cadê meu pedido?", "veio errado, pedi sem cebola"] },
    { n: 5, titulo: "Bônus: registrar reclamação", desc: "Criar a tool registrar_ocorrencia e ver o protocolo aparecer.", testes: ["meu lanche veio frio, quero reclamar"] }
  ],
  // Roteiro de mensagens rápidas na tela do cliente
  RAPIDAS: ["Cadê meu pedido?", "Tem opção vegetariana?", "Veio errado", "Quanto tempo demora?"]
};
