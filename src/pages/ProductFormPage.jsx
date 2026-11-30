import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

const SKU_REGEX = /^[A-Z]{2}-\d{5}$/;

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      setLoading(true);
      setLoadError('');
      try {
        const categoriesRes = await api.get('/categories');
        if (cancelled) return;
        setCategories(categoriesRes.data);

        if (isEdit) {
          const productRes = await api.get(`/products/${id}`);
          if (cancelled) return;
          const p = productRes.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: String(p.price ?? ''),
            stock: String(p.stock ?? ''),
            status: p.status ?? 'active',
          });
        } else {
          setForm(INITIAL_FORM);
        }
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || 'Không thể tải dữ liệu');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadFormData();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function validate() {
    const newErrors = {};
    const trimmedName = form.name.trim();
    const trimmedSku = form.sku.trim();

    if (!trimmedName) {
      newErrors.name = 'Vui lòng nhập tên sản phẩm';
    } else if (trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    if (!trimmedSku) {
      newErrors.sku = 'Vui lòng nhập mã SKU';
    } else if (!SKU_REGEX.test(trimmedSku)) {
      newErrors.sku = 'SKU phải đúng dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)';
    }

    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    const priceText = String(form.price).trim();
    const priceNum = Number(priceText);
    if (!priceText || Number.isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }

    const stockText = String(form.stock).trim();
    const stockNum = Number(stockText);
    if (!stockText || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return newErrors;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    setSubmitError('');

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) {
        setLoadError('Không tìm thấy sản phẩm');
      } else if (data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else {
        setSubmitError(data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn-secondary">
          Quay lại
        </Link>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && loadError && (
        <div className="state-box error-box" data-testid="error-message">
          <p>{loadError}</p>
          <Link to="/products" className="btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      )}

      {!loading && !loadError && (
        <form
          className="product-form"
          data-testid="product-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {submitError && (
            <div className="form-alert" data-testid="error-message">
              {submitError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Tên sản phẩm</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Bàn phím cơ K87"
            />
            {errors.name && (
              <p className="field-error" data-testid="field-error-name">
                {errors.name}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sku">Mã SKU</label>
              <input
                id="sku"
                name="sku"
                type="text"
                value={form.sku}
                onChange={handleChange}
                placeholder="Ví dụ: KEY-0001"
              />
              {errors.sku && (
                <p className="field-error" data-testid="field-error-sku">
                  {errors.sku}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="category">Danh mục</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="field-error" data-testid="field-error-category">
                  {errors.category}
                </p>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Giá (₫)</label>
              <input
                id="price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="Ví dụ: 1290000"
              />
              {errors.price && (
                <p className="field-error" data-testid="field-error-price">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stock">Tồn kho</label>
              <input
                id="stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Ví dụ: 10"
              />
              {errors.stock && (
                <p className="field-error" data-testid="field-error-stock">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="status">Trạng thái</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
            {errors.status && (
              <p className="field-error" data-testid="field-error-status">
                {errors.status}
              </p>
            )}
          </div>

          <div className="form-actions">
            <Link to="/products" className="btn-secondary">
              Huỷ
            </Link>
            <button
              type="submit"
              className="btn-primary"
              data-testid="submit-button"
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

