function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Tạo hoặc cập nhật file trên GitHub repo
 * @param {Object} opts
 * @param {string} opts.token - GitHub token lấy từ Firebase
 * @param {string} opts.owner - Chủ repo (vd: "anhsung986")
 * @param {string} opts.repo - Tên repo (vd: "lovelink")
 * @param {string} opts.branch - Nhánh (vd: "main")
 * @param {string} opts.filePath - Đường dẫn file trên repo (vd: "pl/totinh.html")
 * @param {string} opts.content - Nội dung file thuần
 * @param {string} opts.message - Commit message
 */
export async function createOrUpdateGithubFile({
  token,
  owner,
  repo,
  branch = "main",
  filePath,
  content,
  message
}) {
  const cleanPath = filePath.replace(/^\/+/, "");
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`;

  // Kiểm tra xem file đã tồn tại chưa để lấy sha (nếu có thì phải gửi kèm sha mới update được)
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

  const body = {
    message: message || `Create ${cleanPath}`,
    content: utf8ToBase64(content),
    branch
  };
  if (sha) body.sha = sha;

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await putRes.json();
  if (!putRes.ok) {
    throw new Error(data.message || `GitHub API lỗi (${putRes.status})`);
  }
  return data;
    }
