export default function ConfirmDialog({ product, deleting, onCancel, onConfirm }) {
  if (!product) return null;

  return (
    <div className="dialog-overlay">
      <div className="dialog-box" data-testid="confirm-dialog" role="dialog" aria-modal="true">
        <h2 className="dialog-title">Xác nhận xoá</h2>
        <p className="dialog-message">
          Bạn có chắc chắn muốn xoá sản phẩm <strong>{product.name}</strong>?
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn-secondary"
            data-testid="confirm-no"
            onClick={onCancel}
            disabled={deleting}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn-danger"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}

