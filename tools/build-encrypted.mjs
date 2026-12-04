import fs from "node:fs";
import path from "node:path";

const FALLBACK_KEY = "LL_PHD_MULTI_2026";

function mixBytes(bytes, secret, salt) {
  const key = `${secret}::${salt}`;
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    const k = key.charCodeAt(i % key.length);
    const shift = (i * 7 + salt.charCodeAt(i % salt.length)) & 0xff;
    out[i] = (bytes[i] ^ k ^ shift) & 0xff;
  }
  return out;
}

function encryptMultiLayer(plainText, secret) {
  const salt = Math.random().toString(36).slice(2, 10);
  const utf8 = new TextEncoder().encode(String(plainText));
  const mixed = mixBytes(utf8, secret, salt);
  mixed.reverse();
  const b64 = Buffer.from(mixed)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${salt}.${b64}`;
}

function encodeFileName(plainName, prefix, secret) {
  const token = encryptMultiLayer(plainName, secret).replace(/\./g, "_");
  return `${prefix}_${token}.html`;
}

// Chạy: node tools/build-encrypted.mjs <pl|ad> <ten-goi-nho> <file-html-goc> <key-lay-tu-firebase-console>
const [, , branch, plainAlias, rawSourceFile, secretKeyArg] = process.argv;

if (!["pl", "ad"].includes(branch) || !plainAlias || !rawSourceFile || !secretKeyArg) {
  console.log("Cách dùng: node tools/build-encrypted.mjs <pl|ad> <ten-goi-nho> <file-html-goc> <secret-key>");
  process.exit(1);
}

const secretKey = secretKeyArg.trim() || FALLBACK_KEY;
const rawHtml = fs.readFileSync(rawSourceFile, "utf8");

// Chỉ mã hóa nội dung và tên file — KHÔNG ghi secretKey vào file đầu ra trên GitHub
const cipherPayload = encryptMultiLayer(rawHtml, secretKey);
const encodedFileName = encodeFileName(plainAlias, branch, secretKey);
const outPath = path.join(branch, encodedFileName);

const outputHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>...</title>
</head>
<body>
  <script id="enc-payload" type="text/plain">${cipherPayload}</script>
  <script type="module">
    import { decryptMultiLayer } from "../js/cipher.js";

    let pendingLinkId = "";
    window.addEventListener("message", (event) => {
      if (event.data?.linkId) pendingLinkId = event.data.linkId;
      if (event.data?.type === "RENDER_ENCRYPTED" && event.data.secretKey) {
        const cipher = document.getElementById("enc-payload").textContent.trim();
        const html = decryptMultiLayer(cipher, event.data.secretKey);
        document.open();
        document.write(html);
        document.close();
        if (pendingLinkId) {
          window.postMessage({ type: "INIT_ROOM", linkId: pendingLinkId }, "*");
        }
      }
    });
  </script>
</body>
</html>
`;

fs.mkdirSync(branch, { recursive: true });
fs.writeFileSync(outPath, outputHtml, "utf8");

console.log("Đã tạo file (không chứa key):", outPath);
console.log("Tên file mã hóa:", encodedFileName);
    
