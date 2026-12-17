const API_URL = import.meta.env.VITE_API_URL ?? "";

async function request(path, options = {}) {
  const telegramInitData = window.Telegram?.WebApp?.initData;
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(telegramInitData ? { "X-Telegram-Init-Data": telegramInitData } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `API request failed: ${response.status}`);
    error.code = payload.code;
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const api = {
  getBotStatus: () => request("/api/bot/status"),
  getProfile: () => request("/api/profile"),
  getProducts: () => request("/api/products"),
  verifyPlayer: (playerId) =>
    request("/api/players/verify", {
      method: "POST",
      body: JSON.stringify({ playerId }),
    }),
  verifyTelegramUser: (username) =>
    request("/api/telegram/verify", {
      method: "POST",
      body: JSON.stringify({ username }),
    }),
  createOrder: (payload, idempotencyKey) =>
    request("/api/orders", {
      method: "POST",
      ...(idempotencyKey ? { headers: { "Idempotency-Key": idempotencyKey } } : {}),
      body: JSON.stringify(payload),
    }),
  getOrders: () => request("/api/orders?limit=100"),
  getOrder: (orderId) => request(`/api/orders/${encodeURIComponent(orderId)}`),
  createTopUp: (amount) =>
    request("/api/top-ups", {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
  getTopUp: (topUpId) => request(`/api/top-ups/${encodeURIComponent(topUpId)}`),
  getTopUps: () => request("/api/top-ups"),
};
