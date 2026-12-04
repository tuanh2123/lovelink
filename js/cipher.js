const DEFAULT_KEY = "LL_PHD_MULTI_2026";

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

export function encryptMultiLayer(plainText, secret = DEFAULT_KEY) {
  const salt = Math.random().toString(36).slice(2, 10);
  const utf8 = new TextEncoder().encode(String(plainText));
  const mixed = mixBytes(utf8, secret, salt);
  mixed.reverse();

  let bin = "";
  for (let i = 0; i < mixed.length; i++) {
    bin += String.fromCharCode(mixed[i]);
  }
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${salt}.${b64}`;
}

export function decryptMultiLayer(cipherPayload, secret = DEFAULT_KEY) {
  try {
    const raw = String(cipherPayload || "").trim();
    const dotIndex = raw.indexOf(".");
    if (dotIndex === -1) return "";

    const salt = raw.slice(0, dotIndex);
    const b64Part = raw.slice(dotIndex + 1);

    let b64 = b64Part.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";

    const bin = atob(b64);
    const mixed = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      mixed[i] = bin.charCodeAt(i);
    }

    mixed.reverse();
    const utf8 = mixBytes(mixed, secret, salt);
    return new TextDecoder().decode(utf8);
  } catch (err) {
    console.error("Lỗi giải mã:", err);
    return "";
  }
}

// Tạo tên file mã hóa nhiều lớp (chỉ dùng chữ & số an toàn cho đường dẫn file)
export function encodeFileName(plainName, prefix = "f", secret = DEFAULT_KEY) {
  const token = encryptMultiLayer(plainName, secret).replace(/\./g, "_");
  return `${prefix}_${token}.html`;
}
