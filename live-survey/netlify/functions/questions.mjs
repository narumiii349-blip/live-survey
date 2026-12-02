import questions from "../../questions.json";

export default async () =>
  new Response(JSON.stringify(questions), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const config = { path: "/api/questions" };
