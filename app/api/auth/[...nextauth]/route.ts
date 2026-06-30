import { handlers } from "@/auth"

// Force dynamic so Auth.js doesn't try to statically analyze missing envs
export const dynamic = "force-dynamic";

export const { GET, POST } = handlers ?? { GET: () => new Response("Auth not configured", { status: 500 }), POST: () => new Response("Auth not configured", { status: 500 }) };
