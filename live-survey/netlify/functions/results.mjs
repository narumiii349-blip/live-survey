import { getStore } from "@netlify/blobs";
import questions from "../../questions.json";

export default async (req) => {
  const store = getStore({ name: "survey", consistency: "strong" });
  const only = new URL(req.url).searchParams.get("q"); // 指定された設問だけ集計（読み取り回数を減らす）
  const out = {};

  await Promise.all(
    questions.filter((q) => !only || q.id === only).map(async (q) => {
      const { blobs } = await store.list({ prefix: `${q.id}/` });
      if (q.type === "choice") {
        const counts = q.options.map(() => 0);
        for (const b of blobs) {
          const i = Number(b.key.split("/")[1].split("-")[0]);
          if (counts[i] !== undefined) counts[i]++;
        }
        out[q.id] = { total: blobs.length, counts };
      } else {
        const keys = blobs.map((b) => b.key).sort().reverse().slice(0, 100);
        const texts = await Promise.all(keys.map((k) => store.get(k)));
        out[q.id] = {
          total: blobs.length,
          texts: keys.map((k, i) => ({ k, t: texts[i] })).filter((x) => x.t),
        };
      }
    })
  );

  return new Response(JSON.stringify(out), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/results" };
