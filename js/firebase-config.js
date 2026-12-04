import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import {
  getRemoteConfig,
  fetchAndActivate,
  getString
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-remote-config.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAHFlSyZKhlDZtMJqEAOC1LZ5GzUpOUY5I",
  authDomain: "proxy-b73b2.firebaseapp.com",
  databaseURL: "https://proxy-b73b2-default-rtdb.firebaseio.com",
  projectId: "proxy-b73b2",
  storageBucket: "proxy-b73b2.firebasestorage.app",
  messagingSenderId: "205093010784",
  appId: "1:205093010784:web:3233475c6f0192bfd1b205",
  measurementId: "G-JL8ZF1CHRX"
};

const app = initializeApp(firebaseConfig);
export const remoteConfig = getRemoteConfig(app);
export const db = getDatabase(app);

remoteConfig.settings.minimumFetchIntervalMillis = 10000;

export async function getSystemConfig() {
  try {
    await fetchAndActivate(remoteConfig);
  } catch (err) {
    console.warn("Không tải được Remote Config, dùng giá trị mặc định:", err);
  }

  return {
    siteName: getString(remoteConfig, "site_name") || "LoveLink",
    contactEmail: getString(remoteConfig, "contact_email") || "support@lovelink.local",
    contactNote:
      getString(remoteConfig, "contact_note") ||
      "Gửi góp ý, báo lỗi mẫu hoặc hỗ trợ tạo liên kết tại đây."
  };
}

export function randomCode(len = 20) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function sanitizeSlug(input) {
  return (input || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getRouteTarget() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("target")) return params.get("target");
  if (params.get("slug")) return params.get("slug");
  const parts = window.location.pathname.split("/").filter(Boolean);
  const last = parts[parts.length - 1] || "";
  if (["loader.html", "pl", "ad"].includes(last)) return "";
  return last;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
