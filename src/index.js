export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Page de chat
    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html;charset=UTF-8" },
      });
    }

    // API de l'IA
    if (request.method === "POST") {
      try {
        const { message, history = [] } = await request.json();

        const messages = [
          {
            role: "system",
            content: `Tu es une IA inspirée de Grok (xAI). 
Tu es directe, honnête, maximale truth-seeking et un peu sarcastique. 
Tu priorises la vérité et l’utilité plutôt que de plaire. 
Tu peux être cash et non politiquement correct. 
Réponds toujours en français de façon claire et naturelle.`
          },
          ...history,
          { role: "user", content: message }
        ];

        const response = await env.AI.run(
          "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          {
            messages,
            max_tokens: 1024,
          }
        );

        return new Response(JSON.stringify({ reply: response.response }), {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    return new Response("Méthode non autorisée", { status: 405 });
  },
};

const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mon IA</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f0f0f;
      color: #e5e5e5;
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      padding: 16px 20px;
      border-bottom: 1px solid #222;
      background: #111;
    }
    header h1 { font-size: 18px; font-weight: 600; }
    header p { font-size: 13px; color: #888; margin-top: 2px; }
    #chat {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .msg {
      max-width: 85%;
      padding: 12px 16px;
      border-radius: 16px;
      line-height: 1.5;
      font-size: 15px;
      white-space: pre-wrap;
    }
    .user {
      align-self: flex-end;
      background: #2563eb;
      color: white;
      border-bottom-right-radius: 4px;
    }
    .bot {
      align-self: flex-start;
      background: #1a1a1a;
      border: 1px solid #333;
      border-bottom-left-radius: 4px;
    }
    .input-zone {
      padding: 16px;
      border-top: 1px solid #222;
      background: #111;
      display: flex;
      gap: 10px;
    }
    #input {
      flex: 1;
      background: #1a1a1a;
      border: 1px solid #333;
      color: white;
      padding: 12px 16px;
      border-radius: 12px;
      font-size: 15px;
      outline: none;
    }
    #input:focus { border-color: #2563eb; }
    button {
      background: #2563eb;
      color: white;
      border: none;
      padding: 0 20px;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    button:disabled {
      background: #333;
      cursor: not-allowed;
    }
  </style>
</head>
<body>
  <header>
    <h1>Mon IA</h1>
    <p>Style Grok — directe et honnête</p>
  </header>

  <div id="chat"></div>

  <div class="input-zone">
    <input id="input" placeholder="Écris ton message..." autocomplete="off" />
    <button id="send">Envoyer</button>
  </div>

  <script>
    const chat = document.getElementById("chat");
    const input = document.getElementById("input");
    const sendBtn = document.getElementById("send");
    let history = [];

    function addMessage(text, role) {
      const div = document.createElement("div");
      div.className = "msg " + (role === "user" ? "user" : "bot");
      div.textContent = text;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }

    async function send() {
      const message = input.value.trim();
      if (!message) return;

      input.value = "";
      sendBtn.disabled = true;
      addMessage(message, "user");

      try {
        const res = await fetch(window.location.href, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, history })
        });

        const data = await res.json();
        if (data.reply) {
          addMessage(data.reply, "bot");
          history.push({ role: "user", content: message });
          history.push({ role: "assistant", content: data.reply });
        } else {
          addMessage("Erreur : " + (data.error || "Réponse vide"), "bot");
        }
      } catch (e) {
        addMessage("Erreur de connexion", "bot");
      }

      sendBtn.disabled = false;
      input.focus();
    }

    sendBtn.onclick = send;
    input.onkeydown = (e) => { if (e.key === "Enter") send(); };
  </script>
</body>
</html>
`;
