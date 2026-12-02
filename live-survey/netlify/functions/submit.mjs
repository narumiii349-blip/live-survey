import { getStore } from "@netlify/blobs";
import questions from "../../questions.json";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }

  const q = questions.find((x) => x.id === body.id);
  if (!q) return json({ error: "unknown question" }, 400);

  // 回答者を特定できる情報（IP・端末など）は一切保存しません
  const store = getStore({ name: "survey", consistency: "strong" });
  const uid = crypto.randomUUID();

  if (q.type === "choice") {
    const i = Number(body.choice);
    if (!Number.isInteger(i) || i < 0 || i >= q.options.length) return json({ error: "bad choice" }, 400);
    // 選んだ番号をキー名に含めるので、集計時に中身を読まずに数えられます
    await store.set(`${q.id}/${i}-${uid}`, "1");
  } else {
    const text = String(body.text || "").trim().slice(0, 200);
    if (!text) return json({ error: "empty" }, 400);
    await store.set(`${q.id}/${String(Date.now()).padStart(13, "0")}-${uid}`, text);
  }
  return json({ ok: true });
};

export const config = { path: "/api/submit" };
