import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ConfirmDialog from '../components/ConfirmDialog';
import ProductTable from '../components/ProductTable';
import { useToast } from '../context/ToastContext';
import useProductSearch, { PAGE_LIMIT } from '../hooks/useProductSearch';

const VALID_STATUSES = new Set(['active', 'inactive']);

function parsePage(value) {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const q = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const rawStatus = searchParams.get('status') || '';
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : '';
  const page = parsePage(searchParams.get('page'));

  const [searchText, setSearchText] = useState(q);
  const debounceRef = useRef(null);
  const latestSearchParamsRef = useRef(searchParams);
  latestSearchParamsRef.current = searchParams;

  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [actionError, setActionError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data: products, total, loading, error: fetchError, refetch } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
  const isPageOutOfBounds = !loading && !fetchError && total > 0 && page > totalPages;
  const displayError = actionError || fetchError;

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories');
      const list = res.data || [];
      setCategories(list);
      const map = {};
      list.forEach((cat) => {
        map[cat.id] = cat.name;
      });
      setCategoryMap(map);
    } catch {
      // Lỗi tải danh mục không chặn thao tác tìm kiếm/lọc hiện tại
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setSearchText((prev) => (prev.trim() === q ? prev : q));
  }, [q]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPageOutOfBounds) return;
    const next = new URLSearchParams(latestSearchParamsRef.current);
    if (totalPages > 1) {
      next.set('page', String(totalPages));
    } else {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  }, [isPageOutOfBounds, totalPages, setSearchParams]);

  function handleSearchChange(e) {
    const nextValue = e.target.value;
    setSearchText(nextValue);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      const trimmed = nextValue.trim();
      const currentParams = latestSearchParamsRef.current;
      const currentQ = (currentParams.get('q') || '').trim();
      if (trimmed === currentQ) return;

      const next = new URLSearchParams(currentParams);
      if (trimmed) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      next.delete('page');
      setActionError('');
      setSearchParams(next);
    }, 500);
  }

  function handleCategoryChange(e) {
    const nextCategory = e.target.value;
    const next = new URLSearchParams(searchParams);
    if (nextCategory) {
      next.set('category', nextCategory);
    } else {
      next.delete('category');
    }
    next.delete('page');
    setActionError('');
    setSearchParams(next);
  }

  function handleStatusChange(e) {
    const nextStatus = e.target.value;
    const next = new URLSearchParams(searchParams);
    if (nextStatus) {
      next.set('status', nextStatus);
    } else {
      next.delete('status');
    }
    next.delete('page');
    setActionError('');
    setSearchParams(next);
  }

  function goToPage(nextPage) {
    const bounded = Math.max(1, Math.min(totalPages, nextPage));
    if (bounded === page) return;
    const next = new URLSearchParams(searchParams);
    if (bounded > 1) {
      next.set('page', String(bounded));
    } else {
      next.delete('page');
    }
    setActionError('');
    setSearchParams(next);
  }

  function handleRetry() {
    setActionError('');
    if (categories.length === 0) {
      loadCategories();
    }
    refetch();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      setDeleteTarget(null);
      setActionError(err.response?.data?.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeleting(false);
    }
  }

  const isBusy = loading || isPageOutOfBounds;

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="search-input"
          data-testid="search-input"
          aria-label="Tìm theo tên hoặc SKU"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchText}
          onChange={handleSearchChange}
        />

        <select
          className="filter-select"
          data-testid="category-filter"
          aria-label="Lọc theo danh mục"
          value={category}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          data-testid="status-filter"
          aria-label="Lọc theo trạng thái"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {isBusy && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!isBusy && displayError && (
        <div className="state-box error-box" data-testid="error-message">
          <p>{displayError}</p>
          <button
            type="button"
            className="btn-primary"
            data-testid="retry-button"
            onClick={handleRetry}
          >
            Thử lại
          </button>
        </div>
      )}

      {!isBusy && !displayError && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!isBusy && !displayError && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onDelete={(product) => setDeleteTarget(product)}
          />

          <div className="pagination">
            <button
              type="button"
              className="btn-secondary"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn-secondary"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        product={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
