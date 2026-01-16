const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const commitRound = async () => {
  const res = await fetch(`${BASE_URL}/rounds/commit`, { method: "POST" });
  return res.json();
};

export const startRound = async (id, body) => {
  const res = await fetch(`${BASE_URL}/rounds/${id}/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
};

export const revealRound = async (id) => {
  const res = await fetch(`${BASE_URL}/rounds/${id}/reveal`, {
    method: "POST"
  });
  return res.json();
};

export const getRounds = async (limit = 20) => {
  const res = await fetch(`${BASE_URL}/rounds?limit=${limit}`);
  return res.json();
};

export const getRound = async (id) => {
  const res = await fetch(`${BASE_URL}/rounds/${id}`);
  return res.json();
};

export const verifyRound = async (params) => {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE_URL}/verify?${q}`);
  return res.json();
};
