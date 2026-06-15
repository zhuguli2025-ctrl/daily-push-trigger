/**
 * Vercel Serverless Function
 * 每天 UTC 00:00（北京时间 08:00）触发 GitHub Actions Dispatch
 * 环境变量：GH_TOKEN（在 Vercel 后台配置）
 */
export default async function handler(req, res) {
  const token = process.env.GH_TOKEN;
  const repo  = "zhuguli2025-ctrl/lark-bot";
  const workflow = "daily-push.yml";

  if (!token) {
    return res.status(500).json({ error: "GH_TOKEN not set" });
  }

  try {
    const resp = await fetch(
      `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`,
      {
        method: "POST",
        headers: {
          "Authorization": `token ${token}`,
          "Accept": "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ref: "main" }),
      }
    );

    const now = new Date().toISOString();
    if (resp.status === 204) {
      console.log(`[${now}] Triggered successfully`);
      return res.status(200).json({ ok: true, triggered_at: now });
    } else {
      const body = await resp.text();
      console.error(`[${now}] Failed: ${resp.status} ${body}`);
      return res.status(resp.status).json({ ok: false, status: resp.status, body });
    }
  } catch (err) {
    console.error("Trigger error:", err);
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
