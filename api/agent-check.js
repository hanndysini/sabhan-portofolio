import { createSign } from "node:crypto";

const OWNER = "hanndysini";
const REPO = "sabhan-portofolio";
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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const appId = process.env.GITHUB_APP_ID;
  let privateKey = process.env.GITHUB_APP_PRIVATE_KEY;
  const installationId = process.env.GITHUB_APP_INSTALLATION_ID;

  const config = {
    appIdPresent: Boolean(appId),
    privateKeyPresent: Boolean(privateKey),
    installationIdPresent: Boolean(installationId),
  };

  if (!appId || !privateKey || !installationId) {
    return res.status(500).json({ ok: false, stage: "configuration", config });
  }

  try {
    privateKey = privateKey.replace(/\\n/g, "\n");
    const jwt = makeAppJwt(appId, privateKey);
    const tokenResponse = await fetch(`${API}/app/installations/${installationId}/access_tokens`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + jwt,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
      return res.status(502).json({
        ok: false,
        stage: "installation_token",
        status: tokenResponse.status,
        error: tokenData.message || "GitHub rejected the installation token request",
        config,
      });
    }

    const repoResponse = await fetch(`${API}/repos/${OWNER}/${REPO}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + tokenData.token,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    const repoData = await repoResponse.json();
    if (!repoResponse.ok) {
      return res.status(502).json({
        ok: false,
        stage: "repository_access",
        status: repoResponse.status,
        error: repoData.message || "GitHub repository access failed",
        config,
      });
    }

    return res.status(200).json({
      ok: true,
      stage: "complete",
      message: "GitHub App authentication and repository access succeeded.",
      repository: repoData.full_name,
      permissions: repoData.permissions || null,
      tested: ["App JWT", "Installation access token", "Repository read access"],
      config,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      stage: "runtime",
      error: error instanceof Error ? error.message : "Unexpected error",
      config,
    });
  }
}