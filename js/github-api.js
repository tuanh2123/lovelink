import { remoteConfig } from "./firebase-config.js";
import { fetchAndActivate, getString } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-remote-config.js";

// Để sẵn username (owner), repo và branch ngay trong file
const GITHUB_CONFIG = {
  owner: "anhsung986", // Đổi thành username GitHub của bạn nếu khác
  repo: "lovelink",    // Tên repo GitHub
  branch: "main"       // Nhánh đích
};

// Tên tham số chứa token trên Firebase Remote Config
const TOKEN_PARAM_KEY = "github_token";

export async function getGithubTokenFromFirebase() {
  try {
    await fetchAndActivate(remoteConfig);
  } catch (err) {
    console.warn("Không fetch được Remote Config mới, thử đọc giá trị hiện có:", err);
  }
  return getString(remoteConfig, TOKEN_PARAM_KEY).trim();
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Tạo hoặc cập nhật file trên GitHub repo cố định, chỉ lấy token từ Firebase
 */
export async function createOrUpdateGithubFile({ filePath, content, message }) {
  const token = await getGithubTokenFromFirebase();
  if (!token) {
    throw new Error(`Chưa lấy được token từ Firebase Remote Config (tham số "${TOKEN_PARAM_KEY}").`);
  }

  const { owner, repo, branch } = GITHUB_CONFIG;
  const cleanPath = String(filePath || "").replace(/^\/+/, "");
  if (!cleanPath) {
    throw new Error("Thiếu đường dẫn file (filePath).");
  }

  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`;

  // Kiểm tra file đã tồn tại chưa để lấy sha khi cập nhật
  let sha = "";
  const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json"
    }
  });

  if (checkRes.ok) {
    const existing = await checkRes.json();
    sha = existing.sha || "";
  }

  const payload = {
    message: message || `Create ${cleanPath}`,
    content: utf8ToBase64(content),
    branch
  };
  if (sha) payload.sha = sha;

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await putRes.json();
  if (!putRes.ok) {
    throw new Error(data.message || `GitHub API lỗi (${putRes.status})`);
  }

  return data;
}
