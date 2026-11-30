import { useNavigate } from 'react-router-dom';
import { DEFAULT_CATEGORY_NAMES, formatPrice } from '../utils/format';

export default function ProductRow({ product, categoryMap, onDelete }) {
  const navigate = useNavigate();

  const categoryName =
    categoryMap?.[product.category] ||
    DEFAULT_CATEGORY_NAMES[product.category] ||
    product.category;

  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName}</td>
      <td data-label="Giá" className="cell-price">
        {formatPrice(product.price)}
      </td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết sách</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <button
            type="button"
            className="btn-edit"
            data-testid="edit-button"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-delete"
            data-testid="delete-button"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}

