import { getStore } from "@netlify/blobs";

export default async (req) => {
  const key = Netlify.env.get("ADMIN_KEY");
  if (req.method !== "POST" || !key || req.headers.get("x-admin-key") !== key) {
    return new Response("forbidden", { status: 403 });
  }
  const { deletedBlobs } = await getStore({ name: "survey", consistency: "strong" }).deleteAll();
  return new Response(JSON.stringify({ deleted: deletedBlobs }), {
    headers: { "content-type": "application/json" },
  });
};

export const config = { path: "/api/reset" };
