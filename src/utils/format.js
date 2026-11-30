// Các hàm định dạng và hằng số dùng chung

export const DEFAULT_CATEGORY_NAMES = {
  keyboard: 'Bàn phím',
  mouse: 'Chuột',
  monitor: 'Màn hình',
  desk: 'Bàn làm việc',
  chair: 'Ghế văn phòng',
};

export function formatPrice(price) {
  return `${new Intl.NumberFormat('vi-VN').format(price)} ₫`;
}

