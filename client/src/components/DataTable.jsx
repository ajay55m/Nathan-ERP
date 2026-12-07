import React, { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faSort,
  faSortUp,
  faSortDown,
  faEye,
  faPenToSquare,
  faTrash,
  faPrint,
  faInbox,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function DataTable({
  columns = [],
  data = [],
  searchable = true,
  searchPlaceholder = 'Search records...',
  onView,
  onEdit,
  onDelete,
  onPrint,
  extraActions,
  toolbarExtra,
  defaultPageSize = 10,
  emptyMessage = 'No matching records found.',
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const hasActions = Boolean(onView || onEdit || onDelete || onPrint || extraActions);

  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.trim().toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, search, columns]);

  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const numA = Number(av);
      const numB = Number(bv);
      if (!Number.isNaN(numA) && !Number.isNaN(numB) && av !== '' && bv !== '') {
        return sortDir === 'asc' ? numA - numB : numB - numA;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filteredData, sortKey, sortDir]);

  const totalRows = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);

  const pagedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (col) => {
    if (col.sortable === false) return;
    if (sortKey === col.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('asc');
    }
  };

  const renderCell = (col, row) => {
    if (col.render) return col.render(row[col.key], row);
    const val = row[col.key];
    if (col.type === 'status') return <StatusBadge status={val} />;
    if (col.type === 'currency') return formatCurrency(val);
    if (col.type === 'date') return formatDate(val);
    return val ?? '-';
  };

  const startIndex = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalRows);

  return (
    <div className="card">
      {(searchable || toolbarExtra) && (
        <div className="datatable-toolbar">
          {searchable ? (
            <div className="datatable-search">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="search-ico" />
              <input
                type="text"
                value={search}
                placeholder={searchPlaceholder}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          ) : (
            <div />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {toolbarExtra}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Rows:</span>
              <select
                className="form-control"
                style={{ width: 76, padding: '5px 8px', height: 34 }}
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const isSortable = col.sortable !== false;
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    className={isSortable ? 'sortable' : ''}
                    style={{ textAlign: col.align || 'left' }}
                    onClick={() => handleSort(col)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {col.label}
                      {isSortable && (
                        <FontAwesomeIcon
                          icon={
                            isSorted ? (sortDir === 'asc' ? faSortUp : faSortDown) : faSort
                          }
                          style={{ opacity: isSorted ? 1 : 0.4, fontSize: 11 }}
                        />
                      )}
                    </span>
                  </th>
                );
              })}
              {hasActions && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {pagedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (hasActions ? 1 : 0)}>
                  <div className="empty-state">
                    <FontAwesomeIcon icon={faInbox} style={{ fontSize: 28, marginBottom: 8, opacity: 0.45 }} />
                    <div>{emptyMessage}</div>
                  </div>
                </td>
              </tr>
            ) : (
              pagedData.map((row, idx) => (
                <tr key={row.id ?? idx}>
                  {columns.map((col) => (
                    <td key={col.key} style={{ textAlign: col.align || 'left' }}>
                      {renderCell(col, row)}
                    </td>
                  ))}
                  {hasActions && (
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div className="table-actions">
                        {extraActions?.(row)}
                        {onView && (
                          <button
                            type="button"
                            className="btn-icon view"
                            title="View"
                            onClick={() => onView(row)}
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </button>
                        )}
                        {onPrint && (
                          <button
                            type="button"
                            className="btn-icon print"
                            title="Print"
                            onClick={() => onPrint(row)}
                          >
                            <FontAwesomeIcon icon={faPrint} />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            type="button"
                            className="btn-icon edit"
                            title="Edit"
                            onClick={() => onEdit(row)}
                          >
                            <FontAwesomeIcon icon={faPenToSquare} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            className="btn-icon delete"
                            title="Delete"
                            onClick={() => onDelete(row)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="datatable-footer">
        <div>
          Showing <strong>{startIndex}</strong> to <strong>{endIndex}</strong> of{' '}
          <strong>{totalRows}</strong> entries
        </div>
        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .map((p, idx, arr) => (
              <React.Fragment key={p}>
                {idx > 0 && arr[idx - 1] !== p - 1 && (
                  <span style={{ padding: '0 4px' }}>...</span>
                )}
                <button
                  type="button"
                  className={`page-btn ${p === currentPage ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              </React.Fragment>
            ))}
          <button
            type="button"
            className="page-btn"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    </div>
  );
}
