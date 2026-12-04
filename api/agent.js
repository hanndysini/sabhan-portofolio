import { createSign, timingSafeEqual } from "node:crypto";

const OWNER = "hanndysini";
const REPO = "sabhan-portofolio";
const BRANCH = "agent-backend";
const API = "https://api.github.com";

function b64url(value) {
  return Buffer.from(value).toString("base64url");
}

function makeAppJwt(appId, privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
  const unsigned = header + "." + payload;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  return unsigned + "." + signer.sign(privateKey).toString("base64url");
}

function authorized(req) {
  const expected = process.env.AGENT_API_SECRET || "";
  const supplied = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function githubHeaders(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: "Bearer " + token,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function installationToken() {
  const appId = process.env.GITHUB_APP_ID;
  let privateKey = process.env.GITHUB_APP_PRIVATE_KEY;
  const installationId = process.env.GITHUB_APP_INSTALLATION_ID;
  if (!appId || !privateKey || !installationId) {
    throw new Error("Missing GitHub App environment variables");
  }
  privateKey = privateKey.replace(/\\n/g, "\n");
  const jwt = makeAppJwt(appId, privateKey);
  const response = await fetch(`${API}/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + jwt,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error("GitHub App token request failed: " + (data.message || response.status));
  return data.token;
}

function validPath(path) {
  return typeof path === "string" &&
    (path.startsWith("src/") || path.startsWith("public/")) &&
    !path.split("/").some(part => part === ".." || part.startsWith(".")) &&
    !path.includes("\\") &&
    !path.toLowerCase().includes(".env");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!authorized(req)) return res.status(401).json({ error: "Unauthorized" });

  try {
    const token = await installationToken();
    const headers = await githubHeaders(token);
    if (req.method === "GET" || req.body?.action === "status") {
      return res.status(200).json({
        ok: true,
        service: "sabhan-portfolio-agent",
        repository: OWNER + "/" + REPO,
        writableBranch: BRANCH,
        capabilities: ["status", "list_files", "read_file", "write_file"],
      });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const action = body.action;

    if (action === "list_files") {
      const response = await fetch(`${API}/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`, { headers });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json({ error: data.message || "GitHub tree request failed" });
      const files = (data.tree || []).filter(item => item.type === "blob" && validPath(item.path)).map(item => ({ path: item.path, size: item.size }));
      return res.status(200).json({ ok: true, files, truncated: Boolean(data.truncated) });
    }

    if (action === "read_file") {
      if (!validPath(body.path)) return res.status(400).json({ error: "Path is outside the permitted src/ and public/ directories" });
      const url = `${API}/repos/${OWNER}/${REPO}/contents/${body.path}?ref=${BRANCH}`;
      const response = await fetch(url, { headers });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json({ error: data.message || "GitHub read failed" });
      if (Array.isArray(data) || !data.content) return res.status(400).json({ error: "Path is not a regular file" });
      return res.status(200).json({ ok: true, path: data.path, sha: data.sha, content: Buffer.from(data.content, "base64").toString("utf8") });
    }

    if (action === "write_file") {
      if (!validPath(body.path)) return res.status(400).json({ error: "Path is outside the permitted src/ and public/ directories" });
      if (typeof body.content !== "string" || body.content.length > 500000) return res.status(400).json({ error: "Content must be a string under 500 KB" });
      if (typeof body.message !== "string" || body.message.length < 5 || body.message.length > 120) return res.status(400).json({ error: "A commit message of 5–120 characters is required" });

      const existingResponse = await fetch(`${API}/repos/${OWNER}/${REPO}/contents/${body.path}?ref=${BRANCH}`, { headers });
      let sha;
      if (existingResponse.ok) {
        const existing = await existingResponse.json();
        sha = existing.sha;
      } else if (existingResponse.status !== 404) {
        const err = await existingResponse.json();
        return res.status(existingResponse.status).json({ error: err.message || "Could not inspect existing file" });
      }

      const response = await fetch(`${API}/repos/${OWNER}/${REPO}/contents/${body.path}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: body.message,
          content: Buffer.from(body.content, "utf8").toString("base64"),
          branch: BRANCH,
          ...(sha ? { sha } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json({ error: data.message || "GitHub write failed" });
      return res.status(200).json({ ok: true, path: body.path, commit: data.commit?.sha, branch: BRANCH, url: data.content?.html_url });
    }

    return res.status(400).json({ error: "Unknown action. Use status, list_files, read_file, or write_file." });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unexpected server error" });
  }
}
