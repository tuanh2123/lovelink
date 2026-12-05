import { db } from "./firebase-config.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-database.js";

const GITHUB_CONFIG = {
  owner: "tuanh2123",
  repo: "lovelink",
  branch: "main"
};

const TOKEN_DB_PATH = "secrets/github_token";

function extractTokenValue(raw) {
  if (!raw) return "";
  if (typeof raw === "string") {
    return raw.replace(/^GITHUB_TOKEN\s*=\s*/i, "").trim();
  }
  if (typeof raw === "object") {
    const candidate = raw.token ?? raw.value ?? raw.key ?? "";
    return String(candidate).replace(/^GITHUB_TOKEN\s*=\s*/i, "").trim();
  }
  return "";
}

export async function getGithubTokenFromFirebase(dbPath = TOKEN_DB_PATH) {
  const snapshot = await get(ref(db, dbPath));
  if (!snapshot.exists()) return "";
  return extractTokenValue(snapshot.val());
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

async function fetchLatestFileSha(apiUrl, branch, token) {
  const checkUrl = `${apiUrl}?ref=${encodeURIComponent(branch)}&_=${Date.now()}`;
  const checkRes = await fetch(checkUrl, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json"
    }
  });

  if (!checkRes.ok) return "";
  const existing = await checkRes.json();
  return existing.sha || "";
}

async function putFileWithRetry(apiUrl, body, token, maxRetries = 4) {
  let attempt = 0;

  while (true) {
    const putRes = await fetch(apiUrl, {
      method: "PUT",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await putRes.json();
    if (putRes.ok) {
      return data;
    }

    const msg = data.message || `GitHub API lỗi (${putRes.status})`;
    const isConflict = putRes.status === 409 || /is at .* but expected/i.test(msg);

    if (!isConflict || attempt >= maxRetries) {
      throw new Error(msg);
    }

    attempt++;
    await new Promise((resolve) => setTimeout(resolve, 300 * attempt));

    const latestSha = await fetchLatestFileSha(apiUrl, body.branch, token);
    if (latestSha) {
      body.sha = latestSha;
    } else {
      delete body.sha;
    }
  }
}

export async function createOrUpdateGithubFile({ filePath, content, message, tokenPath = TOKEN_DB_PATH }) {
  const token = await getGithubTokenFromFirebase(tokenPath);
  if (!token) {
    throw new Error(`Chưa lấy được token từ Realtime Database tại nhánh "${tokenPath}".`);
  }

  const { owner, repo, branch } = GITHUB_CONFIG;
  const cleanPath = String(filePath || "").replace(/^\/+/, "");
  if (!cleanPath) {
    throw new Error("Thiếu đường dẫn file (filePath).");
  }

  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`;
  const sha = await fetchLatestFileSha(apiUrl, branch, token);

  const body = {
    message: message || `Create ${cleanPath}`,
    content: utf8ToBase64(content),
    branch
  };
  if (sha) {
    body.sha = sha;
  }

  return putFileWithRetry(apiUrl, body, token);
}
