import { useEffect, useRef, useState } from "react";
import gameTemplate from "./legacy/game-template.html?raw";
import gameRuntime from "./legacy/game-runtime.js?raw";
import { api } from "./services/api";
import "./styles/game.css";

const RUNTIME_ID = "flex-shop-runtime";

export default function App() {
  const hostRef = useRef(null);
  const [botState, setBotState] = useState({ loading: true, enabled: true, message: "", channel: null });

  async function checkAccess() {
    setBotState((old) => ({ ...old, loading: true }));
    try {
      const result = await api.getBotStatus();
      setBotState({ loading: false, enabled: result.enabled, message: result.message, channel: result.channel });
    } catch {
      setBotState({ loading: false, enabled: false, message: "Kirishni tekshirib bo‘lmadi. Qayta urinib ko‘ring.", channel: null });
    }
  }

  useEffect(() => {
    checkAccess();
  }, []);

  useEffect(() => {
    if (botState.loading || !botState.enabled || (botState.channel?.required && !botState.channel.joined)) return;
    const host = hostRef.current;
    if (!host) return;

    host.innerHTML = gameTemplate;
    window.__FLEX_API__ = api;

    const previousRuntime = document.getElementById(RUNTIME_ID);
    previousRuntime?.remove();

    const runtime = document.createElement("script");
    runtime.id = RUNTIME_ID;
    runtime.textContent = gameRuntime;
    document.body.appendChild(runtime);

    return () => {
      runtime.remove();
      delete window.__FLEX_API__;
      host.replaceChildren();
    };
  }, [botState.loading, botState.enabled, botState.channel?.joined, botState.channel?.required]);

  if (botState.loading) return <div className="maintenance-screen"><div className="maintenance-spinner" /></div>;
  if (!botState.enabled) return <div className="maintenance-screen"><div className="maintenance-card"><div className="maintenance-icon">🛠</div><h1>Texnik ishlar</h1><p>{botState.message}</p><button onClick={() => window.location.reload()}>Qayta tekshirish</button></div></div>;
  if (botState.channel?.required && !botState.channel.joined) return <div className="maintenance-screen"><div className="maintenance-card"><div className="maintenance-icon">📢</div><h1>Kanalga a’zo bo‘ling</h1><p>Do‘konga kirish uchun kanalga a’zo bo‘lish majburiy.</p><a href={botState.channel.url} target="_blank" rel="noopener noreferrer">Kanalni ochish</a><button onClick={checkAccess}>A’zolikni tekshirish</button></div></div>;

  return <div ref={hostRef} />;
}
