import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function publicWebsiteUrl(value: unknown): URL | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !host.includes(".") ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.startsWith("[") ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
    ) return null;
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

async function readImage(response: Response, maxBytes: number): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("The screenshot service returned an empty response.");

  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("The screenshot is larger than 5 MB.");
    }
    chunks.push(value);
  }

  const image = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    image.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return image;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");
  const adminEmail = Deno.env.get("ADMIN_EMAIL")?.trim().toLowerCase();
  const screenshotTemplate = Deno.env.get("SCREENSHOT_API_URL");
  if (!supabaseUrl || !supabaseKey || !adminEmail || !screenshotTemplate) {
    return json({ error: "The preview function is missing Supabase or screenshot service configuration." }, 503);
  }

  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return json({ error: "Sign in to request a preview." }, 401);

  const client = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await client.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Your session is invalid or expired." }, 401);
  if (authData.user.email?.toLowerCase() !== adminEmail) {
    return json({ error: "Only the configured portfolio admin can request previews." }, 403);
  }

  let body: { url?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }
  const target = publicWebsiteUrl(body.url);
  if (!target) return json({ error: "Enter a valid public HTTP or HTTPS website URL." }, 400);

  const screenshotUrl = screenshotTemplate.replace("{url}", encodeURIComponent(target.href));
  let screenshotEndpoint: URL;
  try {
    screenshotEndpoint = new URL(screenshotUrl);
  } catch {
    return json({ error: "SCREENSHOT_API_URL is not a valid URL." }, 500);
  }
  if (screenshotEndpoint.protocol !== "https:") {
    return json({ error: "SCREENSHOT_API_URL must use HTTPS." }, 500);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  let image: Uint8Array;
  let contentType: string;
  let extension: string;
  try {
    const response = await fetch(screenshotEndpoint, { signal: controller.signal });
    if (!response.ok) return json({ error: `Screenshot service returned HTTP ${response.status}.` }, 502);

    contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
    const extensions: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const supportedExtension = extensions[contentType];
    if (!supportedExtension) return json({ error: "Screenshot service did not return a JPEG, PNG, or WebP image." }, 502);

    extension = supportedExtension;
    image = await readImage(response, 5 * 1024 * 1024);
  } catch (error) {
    const message = error instanceof Error && error.message.includes("larger than")
      ? error.message
      : "Could not fetch the screenshot; check the screenshot service and try again.";
    return json({ error: message }, 502);
  } finally {
    clearTimeout(timeout);
  }

  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(target.href));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const path = `previews/${hash}.${extension}`;
  const { error: uploadError } = await client.storage.from("project-images").upload(path, image, {
    contentType,
    cacheControl: "3600",
    upsert: true,
  });
  if (uploadError) return json({ error: `Could not store screenshot: ${uploadError.message}` }, 500);

  const { data } = client.storage.from("project-images").getPublicUrl(path);
  return json({ screenshotUrl: data.publicUrl, notes: [] });
});
