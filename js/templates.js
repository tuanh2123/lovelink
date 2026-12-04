export const TEMPLATES = [
  {
    id: "yeu",
    name: "Tình yêu & Kỷ niệm",
    file: "/mau/yeu.html",
    accent: "#ff4d6d",
    desc: "Giao diện lãng mạn đếm ngày yêu, hiệu ứng tim bay nhẹ nhàng."
  },
  {
    id: "to-tinh",
    name: "Tỏ tình dễ thương",
    file: "/mau/to-tinh.html",
    accent: "#ff758f",
    desc: "Thiệp hỏi 'Làm người yêu anh/em nhé?' với hiệu ứng nút bấm vui nhộn."
  },
  {
    id: "8-3",
    name: "Quốc tế Phụ nữ 8/3",
    file: "/mau/8-3.html",
    accent: "#e83e8c",
    desc: "Thiệp hoa và lời chúc ngọt ngào dành tặng mẹ, cô giáo, người thương."
  },
  {
    id: "20-11",
    name: "Ngày Nhà giáo 20/11",
    file: "/mau/20-11.html",
    accent: "#2b9348",
    desc: "Thiệp tri ân thầy cô trang trọng, ấm áp."
  },
  {
    id: "19-11",
    name: "Quốc tế Nam giới 19/11",
    file: "/mau/19-11.html",
    accent: "#1d3557",
    desc: "Phong cách hiện đại, mạnh mẽ gửi lời chúc tới phái mạnh."
  },
  {
    id: "le",
    name: "Ngày lễ & Sự kiện",
    file: "/mau/le.html",
    accent: "#f77f00",
    desc: "Giao diện rực rỡ dùng cho dịp lễ, Tết, sinh nhật, chúc mừng."
  }
];

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}
