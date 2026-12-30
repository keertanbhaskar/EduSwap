// Asks the trained model in ai-service. Returns false if the service is not configured or is down,
// so chat keeps working on the keyword filter alone.
async function isToxic(text) {
  const base = process.env.AI_SERVICE_URL;
  if (!base || !text) return false;
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return false;
    return (await res.json()).flagged === true;
  } catch (e) {
    console.warn("[aiModeration] unavailable:", e.message);
    return false;
  }
}

module.exports = { isToxic };
