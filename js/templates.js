export const TEMPLATES = [
  {
    id: "to-tinh",
    name: "Tỏ tình",
    badge: "Tỏ tình",
    color: "#e11d48",
    file: "/mau/to-tinh.html",
    desc: "Thiệp hỏi tỏ tình kèm nút Đồng ý / Không đồng ý và gửi lời nhắn lại."
  },
  {
    id: "yeu",
    name: "Tình yêu",
    badge: "Yêu",
    color: "#db2777",
    file: "/mau/yeu.html",
    desc: "Giao diện lãng mạn gửi lời yêu thương và kỷ niệm."
  },
  {
    id: "le",
    name: "Ngày lễ",
    badge: "Lễ",
    color: "#ea580c",
    file: "/mau/le.html",
    desc: "Mẫu rực rỡ dành cho ngày lễ, kỷ niệm, sự kiện đặc biệt."
  },
  {
    id: "8-3",
    name: "Quốc tế Phụ nữ 8-3",
    badge: "8-3",
    color: "#c026d3",
    file: "/mau/8-3.html",
    desc: "Thiệp chúc mừng ấm áp dành cho ngày 8/3."
  },
  {
    id: "20-11",
    name: "Ngày Nhà giáo 20-11",
    badge: "20-11",
    color: "#15803d",
    file: "/mau/20-11.html",
    desc: "Thiệp tri ân thầy cô trang trọng, chân thành."
  },
  {
    id: "19-11",
    name: "Quốc tế Nam giới 19-11",
    badge: "19-11",
    color: "#1d4ed8",
    file: "/mau/19-11.html",
    desc: "Mẫu gọn gàng, hiện đại gửi lời chúc ngày 19/11."
  }
];

export function getTemplateById(id) {
  return TEMPLATES.find((item) => item.id === id) || TEMPLATES[0];
}
