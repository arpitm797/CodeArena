import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { runInDocker } from "../lib/docker-runner";

const secret = process.env.RUNNER_SECRET;
if (!secret || secret.length < 32) {
  throw new Error("Set RUNNER_SECRET to a random value of at least 32 characters.");
}

const port = Number(process.env.PORT ?? 4000);
const maxRequestBytes = 120_000;

function authorized(header: string | undefined) {
  if (!header?.startsWith("Bearer ")) return false;
  const provided = Buffer.from(header.slice(7));
  const expected = Buffer.from(secret);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

const server = createServer(async (request, response) => {
  response.setHeader("content-type", "application/json; charset=utf-8");

  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200).end(JSON.stringify({ ok: true }));
    return;
  }

  if (request.method !== "POST" || request.url !== "/run") {
    response.writeHead(404).end(JSON.stringify({ error: "Not found" }));
    return;
  }

  if (!authorized(request.headers.authorization)) {
    response.writeHead(401).end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }

  try {
    const chunks: Buffer[] = [];
    let bytes = 0;
    for await (const chunk of request) {
      bytes += chunk.length;
      if (bytes > maxRequestBytes) {
        response.writeHead(413).end(JSON.stringify({ error: "Request is too large." }));
        return;
      }
      chunks.push(chunk);
    }

    const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
      language?: unknown;
      code?: unknown;
      input?: unknown;
    };
    if (
      !["javascript", "python", "cpp"].includes(String(body.language)) ||
      typeof body.code !== "string" || body.code.length < 1 || body.code.length > 50_000 ||
      typeof body.input !== "string" || body.input.length > 50_000
    ) {
      response.writeHead(400).end(JSON.stringify({ error: "Invalid request." }));
      return;
    }

    const result = await runInDocker(body.language as "javascript" | "python" | "cpp", body.code, body.input);
    response.writeHead(200).end(JSON.stringify({
      output: result.stdout || result.stderr || result.compile_output || result.status.description || "No output",
      status: result.status.description,
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not run the submitted code.";
    response.writeHead(502).end(JSON.stringify({ error: message }));
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`CodeArena runner listening on port ${port}`);
});
