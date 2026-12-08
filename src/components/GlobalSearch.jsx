import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const NAVY = '#34497e';

const CATEGORY_META = {
    leads: {
        label: 'Leads & Quotes',
        icon: 'file-earmark-text',
        badgeBg: '#eef2ff',
        badgeColor: '#34497e',
    },
    work_orders: {
        label: 'Work Orders / Jobs',
        icon: 'briefcase',
        badgeBg: '#ecfdf5',
        badgeColor: '#059669',
    },
    suppliers: {
        label: 'Suppliers',
        icon: 'truck',
        badgeBg: '#fff7ed',
        badgeColor: '#c2410c',
    },
    glaziers: {
        label: 'Glaziers',
        icon: 'person-badge',
        badgeBg: '#f3e8ff',
        badgeColor: '#7c3aed',
    },
    purchase_orders: {
        label: 'Purchase Orders',
        icon: 'cart-check',
        badgeBg: '#fefce8',
        badgeColor: '#a16207',
    },
};

const normalizeText = (val) => String(val ?? '').toLowerCase();

const matchesQuery = (fields, q) =>
    fields.some((f) => normalizeText(f).includes(q));

// Fallback client-side aggregator if /global-search endpoint is unavailable
const fallbackSearch = async (query) => {
    const q = query.trim().toLowerCase();

    const extractList = (res) => {
        const d = res?.data;
        if (Array.isArray(d)) return d;
        if (Array.isArray(d?.data)) return d.data;
        if (Array.isArray(d?.leads)) return d.leads;
        if (Array.isArray(d?.work_orders)) return d.work_orders;
        if (Array.isArray(d?.orders)) return d.orders;
        if (Array.isArray(d?.suppliers)) return d.suppliers;
        if (Array.isArray(d?.glaziers)) return d.glaziers;
        return [];
    };

    const [leadsRes, woRes, supRes, glazRes, poRes] = await Promise.allSettled([
        api.get('/leads', { params: { search: query } }),
        api.get('/work-orders', { params: { search: query } }),
        api.get('/suppliers', { params: { search: query } }),
        api.get('/glaziers', { params: { search: query } }),
        api.get('/purchase-orders', { params: { search: query } }),
    ]);

    const leads =
        leadsRes.status === 'fulfilled'
            ? extractList(leadsRes.value)
                  .filter((item) =>
                      matchesQuery(
                          [
                              item.id,
                              item.lead_number,
                              item.name,
                              item.client_name,
                              item.email,
                              item.phone,
                              item.phone_number,
                              item.company,
                              item.address,
                          ],
                          q
                      )
                  )
                  .slice(0, 4)
                  .map((item) => ({
                      id: item.id,
                      category: 'leads',
                      title: item.client_name || item.name || `Lead #${item.id}`,
                      subtitle: [
                          item.lead_number || `LD-${item.id}`,
                          item.phone || item.phone_number,
                          item.email,
                      ]
                          .filter(Boolean)
                          .join(' • '),
                      status: item.status,
                      route: `/admin/leads/${item.id}`,
                  }))
            : [];

    const workOrders =
        woRes.status === 'fulfilled'
            ? extractList(woRes.value)
                  .filter((item) =>
                      matchesQuery(
                          [
                              item.id,
                              item.order_number,
                              item.wo_number,
                              item.job_number,
                              item.title,
                              item.client_name,
                              item.customer_name,
                              item.lead?.client_name,
                              item.lead?.name,
                              item.address,
                              item.job_address,
                          ],
                          q
                      )
                  )
                  .slice(0, 4)
                  .map((item) => ({
                      id: item.id,
                      category: 'work_orders',
                      title:
                          item.job_number ||
                          item.order_number ||
                          item.wo_number ||
                          `Job #${item.id}`,
                      subtitle: [
                          item.lead?.client_name || item.client_name || item.customer_name,
                          item.title,
                          item.job_address || item.address,
                      ]
                          .filter(Boolean)
                          .join(' • '),
                      status: item.work_status || item.status,
                      route: `/admin/work-orders/${item.id}`,
                  }))
            : [];

    const suppliers =
        supRes.status === 'fulfilled'
            ? extractList(supRes.value)
                  .filter((item) =>
                      matchesQuery(
                          [
                              item.id,
                              item.name,
                              item.company_name,
                              item.email,
                              item.phone,
                              item.address,
                          ],
                          q
                      )
                  )
                  .slice(0, 4)
                  .map((item) => ({
                      id: item.id,
                      category: 'suppliers',
                      title: item.name || item.company_name || `Supplier #${item.id}`,
                      subtitle: [item.phone, item.email, item.address]
                          .filter(Boolean)
                          .join(' • '),
                      status: item.status,
                      route: '/admin/suppliers',
                  }))
            : [];

    const glaziers =
        glazRes.status === 'fulfilled'
            ? extractList(glazRes.value)
                  .filter((item) =>
                      matchesQuery([item.id, item.name, item.email, item.phone], q)
                  )
                  .slice(0, 3)
                  .map((item) => ({
                      id: item.id,
                      category: 'glaziers',
                      title: item.name || `Glazier #${item.id}`,
                      subtitle: [item.phone, item.email].filter(Boolean).join(' • '),
                      status: item.status,
                      route: '/admin/glaziers',
                  }))
            : [];

    const purchaseOrders =
        poRes.status === 'fulfilled'
            ? extractList(poRes.value)
                  .filter((item) =>
                      matchesQuery(
                          [
                              item.id,
                              item.po_number,
                              item.supplier?.name,
                              item.supplier_name,
                          ],
                          q
                      )
                  )
                  .slice(0, 3)
                  .map((item) => ({
                      id: item.id,
                      category: 'purchase_orders',
                      title: item.po_number || `PO #${item.id}`,
                      subtitle: item.supplier?.name || item.supplier_name || '',
                      status: item.status,
                      route: '/admin/purchase-order',
                  }))
            : [];

    return [...leads, ...workOrders, ...suppliers, ...glaziers, ...purchaseOrders];
};

const GlobalSearch = ({ isOpen, onOpenChange }) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const requestSeqRef = useRef(0);

    // Ctrl+K / Cmd+K global shortcut
    useEffect(() => {
        const handleGlobalKey = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                onOpenChange(true);
                setTimeout(() => inputRef.current?.focus(), 20);
            } else if (e.key === 'Escape' && isOpen) {
                onOpenChange(false);
            }
        };
        window.addEventListener('keydown', handleGlobalKey);
        return () => window.removeEventListener('keydown', handleGlobalKey);
    }, [isOpen, onOpenChange]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 20);
        }
    }, [isOpen]);

    // Debounced search
    const runSearch = useCallback(async (searchText) => {
        const trimmed = searchText.trim();
        if (trimmed.length < 2) {
            setResults([]);
            setLoading(false);
            return;
        }

        const seq = ++requestSeqRef.current;
        setLoading(true);

        try {
            const res = await api.get('/global-search', { params: { q: trimmed } });
            if (seq !== requestSeqRef.current) return;

            const payload = res.data;
            let flat = [];

            if (Array.isArray(payload?.results)) {
                flat = payload.results;
            } else if (payload && typeof payload === 'object') {
                Object.entries(payload).forEach(([cat, list]) => {
                    if (!Array.isArray(list)) return;
                    list.forEach((item) => {
                        const defaultRoute =
                            cat === 'leads'
                                ? `/admin/leads/${item.id}`
                                : cat === 'work_orders'
                                ? `/admin/work-orders/${item.id}`
                                : cat === 'suppliers'
                                ? '/admin/suppliers'
                                : cat === 'glaziers'
                                ? '/admin/glaziers'
                                : '/admin/purchase-order';

                        flat.push({
                            id: item.id,
                            category: CATEGORY_META[cat] ? cat : 'leads',
                            title:
                                item.title ||
                                item.name ||
                                item.job_number ||
                                item.order_number ||
                                item.po_number ||
                                `#${item.id}`,
                            subtitle:
                                item.subtitle ||
                                [item.lead_number, item.phone, item.email, item.address]
                                    .filter(Boolean)
                                    .join(' • '),
                            status: item.status,
                            route: item.route || defaultRoute,
                        });
                    });
                });
            }

            setResults(flat);
            setActiveIndex(0);
        } catch (err) {
            try {
                const fallbackItems = await fallbackSearch(trimmed);
                if (seq !== requestSeqRef.current) return;
                setResults(fallbackItems);
                setActiveIndex(0);
            } catch (fallbackErr) {
                if (seq === requestSeqRef.current) setResults([]);
            }
        } finally {
            if (seq === requestSeqRef.current) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            runSearch(query);
        }, 280);
        return () => clearTimeout(timer);
    }, [query, runSearch]);

    const handleSelect = (item) => {
        if (!item?.route) return;
        onOpenChange(false);
        setQuery('');
        setResults([]);
        navigate(item.route);
    };

    const handleInputKeyDown = (e) => {
        if (!results.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % results.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            handleSelect(results[activeIndex]);
        }
    };

    const groupedSections = Object.keys(CATEGORY_META)
        .map((catKey) => ({
            key: catKey,
            meta: CATEGORY_META[catKey],
            items: results
                .map((item, idx) => ({ ...item, _flatIdx: idx }))
                .filter((item) => item.category === catKey),
        }))
        .filter((sec) => sec.items.length > 0);

    return (
        <div
            ref={containerRef}
            className="tgp-gsearch-wrap"
            onClick={(e) => e.stopPropagation()}
        >
            <style>{`
                .tgp-gsearch-wrap {
                    position: relative;
                    flex: 1;
                    max-width: 380px;
                }

                .tgp-gsearch-trigger {
                    width: 100%;
                    height: 38px;
                    padding: 0 12px;
                    border-radius: 12px;
                    border: 1.5px solid #e5e9f0;
                    background-color: #f8fafc;
                    color: #64748b;
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    font-size: 0.8rem;
                    cursor: text;
                    transition: all 0.16s ease;
                }

                .tgp-gsearch-trigger:hover,
                .tgp-gsearch-trigger.is-focused {
                    background-color: #ffffff;
                    border-color: ${NAVY};
                    box-shadow: 0 0 0 3px rgba(52, 73, 126, 0.1);
                }

                .tgp-gsearch-input {
                    border: none;
                    background: transparent;
                    outline: none;
                    width: 100%;
                    font-size: 0.81rem;
                    color: #1e293b;
                    font-weight: 500;
                }

                .tgp-gsearch-input::placeholder {
                    color: #94a3b8;
                    font-weight: 400;
                }

                .tgp-gsearch-kbd {
                    font-size: 0.66rem;
                    font-weight: 700;
                    color: #64748b;
                    background: #ffffff;
                    border: 1px solid #dfe5ee;
                    border-radius: 6px;
                    padding: 2px 6px;
                    white-space: nowrap;
                    flex-shrink: 0;
                }

                .tgp-gsearch-clear {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    padding: 0 2px;
                    display: inline-flex;
                    align-items: center;
                    cursor: pointer;
                }
                .tgp-gsearch-clear:hover { color: #334155; }

                .tgp-gsearch-panel {
                    position: absolute;
                    top: calc(100% + 10px);
                    left: 0;
                    width: 470px;
                    max-width: calc(100vw - 32px);
                    background: #ffffff;
                    border: 1px solid #e5eaf2;
                    border-radius: 16px;
                    box-shadow: 0 18px 42px rgba(15, 23, 42, 0.16);
                    z-index: 1150;
                    overflow: hidden;
                    animation: tgpDropFade 0.15s ease-out;
                }

                .tgp-gsearch-body {
                    max-height: 390px;
                    overflow-y: auto;
                    padding: 8px;
                }

                .tgp-gsearch-cat {
                    font-size: 0.65rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    color: #94a3b8;
                    padding: 8px 10px 4px;
                }

                .tgp-gsearch-item {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    padding: 9px 10px;
                    border-radius: 11px;
                    cursor: pointer;
                    transition: background-color 0.12s ease;
                }

                .tgp-gsearch-item:hover,
                .tgp-gsearch-item.is-selected {
                    background-color: #f1f5fb;
                }

                .tgp-gsearch-item-icon {
                    width: 34px;
                    height: 34px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.95rem;
                    flex-shrink: 0;
                }

                .tgp-gsearch-status {
                    font-size: 0.66rem;
                    font-weight: 700;
                    padding: 2px 8px;
                    border-radius: 999px;
                    background: #f1f5f9;
                    color: #475569;
                    text-transform: capitalize;
                    flex-shrink: 0;
                }

                .tgp-gsearch-footer {
                    padding: 8px 14px;
                    background: #f8fafc;
                    border-top: 1px solid #eef1f5;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    font-size: 0.68rem;
                    color: #94a3b8;
                }

                @media (max-width: 767.98px) {
                    .tgp-gsearch-wrap {
                        max-width: none;
                        flex: 0 0 auto;
                        display: none;
                    }
                    .tgp-gsearch-trigger.is-closed-mobile {
                        width: 38px;
                        padding: 0;
                        justify-content: center;
                    }
                    .tgp-gsearch-panel {
                        position: fixed;
                        top: 66px;
                        left: 12px;
                        right: 12px;
                        width: auto;
                        max-width: none;
                    }
                }
            `}</style>

            <div
                className={`tgp-gsearch-trigger ${isOpen ? 'is-focused' : 'is-closed-mobile'}`}
                onClick={() => {
                    onOpenChange(true);
                    setTimeout(() => inputRef.current?.focus(), 20);
                }}
            >
                <i className="bi bi-search" style={{ color: isOpen ? NAVY : '#64748b', fontSize: '0.88rem' }}></i>

                <input
                    ref={inputRef}
                    type="text"
                    className={`tgp-gsearch-input ${!isOpen ? 'd-none d-md-block' : ''}`}
                    placeholder="Search leads, jobs, suppliers..."
                    value={query}
                    onFocus={() => onOpenChange(true)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        if (!isOpen) onOpenChange(true);
                    }}
                    onKeyDown={handleInputKeyDown}
                />

                {query ? (
                    <button
                        type="button"
                        className="tgp-gsearch-clear"
                        onClick={(e) => {
                            e.stopPropagation();
                            setQuery('');
                            setResults([]);
                            inputRef.current?.focus();
                        }}
                        title="Clear"
                    >
                        <i className="bi bi-x-circle-fill" style={{ fontSize: '0.85rem' }}></i>
                    </button>
                ) : (
                    <span className="tgp-gsearch-kbd d-none d-xl-inline">Ctrl K</span>
                )}
            </div>

            {isOpen && (
                <div className="tgp-gsearch-panel">
                    <div className="p-2 border-bottom d-md-none bg-light">
                        <input
                            type="text"
                            className="form-control form-control-sm border-0 shadow-none"
                            placeholder="Type lead #, client, job or supplier..."
                            value={query}
                            autoFocus
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleInputKeyDown}
                        />
                    </div>

                    <div className="tgp-gsearch-body">
                        {query.trim().length < 2 ? (
                            <div className="p-3 text-center">
                                <div className="text-muted small mb-2">
                                    Type at least <strong>2 characters</strong> to search across:
                                </div>
                                <div className="d-flex flex-wrap justify-content-center gap-1">
                                    {Object.values(CATEGORY_META).map((m) => (
                                        <span
                                            key={m.label}
                                            className="badge rounded-pill fw-semibold"
                                            style={{
                                                backgroundColor: m.badgeBg,
                                                color: m.badgeColor,
                                                fontSize: '0.7rem',
                                                padding: '5px 10px',
                                            }}
                                        >
                                            <i className={`bi bi-${m.icon} me-1`}></i>
                                            {m.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ) : loading ? (
                            <div className="p-4 text-center text-muted small">
                                <div
                                    className="spinner-border spinner-border-sm me-2"
                                    style={{ color: NAVY }}
                                ></div>
                                Searching records…
                            </div>
                        ) : groupedSections.length === 0 ? (
                            <div className="p-4 text-center text-muted">
                                <i className="bi bi-search fs-4 d-block mb-1 opacity-50"></i>
                                <div className="small fw-semibold text-dark">
                                    No results for "{query}"
                                </div>
                                <div style={{ fontSize: '0.74rem' }}>
                                    Try searching by client name, phone, LD-#, job #, or supplier name.
                                </div>
                            </div>
                        ) : (
                            groupedSections.map((section) => (
                                <div key={section.key} className="mb-1">
                                    <div className="tgp-gsearch-cat">{section.meta.label}</div>
                                    {section.items.map((item) => {
                                        const isSelected = item._flatIdx === activeIndex;
                                        return (
                                            <div
                                                key={`${section.key}-${item.id}`}
                                                className={`tgp-gsearch-item ${isSelected ? 'is-selected' : ''}`}
                                                onMouseEnter={() => setActiveIndex(item._flatIdx)}
                                                onClick={() => handleSelect(item)}
                                            >
                                                <div
                                                    className="tgp-gsearch-item-icon"
                                                    style={{
                                                        backgroundColor: section.meta.badgeBg,
                                                        color: section.meta.badgeColor,
                                                    }}
                                                >
                                                    <i className={`bi bi-${section.meta.icon}`}></i>
                                                </div>

                                                <div className="flex-grow-1 overflow-hidden">
                                                    <div
                                                        className="fw-bold text-dark text-truncate"
                                                        style={{ fontSize: '0.82rem' }}
                                                    >
                                                        {item.title}
                                                    </div>
                                                    {item.subtitle && (
                                                        <div
                                                            className="text-muted text-truncate"
                                                            style={{ fontSize: '0.72rem' }}
                                                        >
                                                            {item.subtitle}
                                                        </div>
                                                    )}
                                                </div>

                                                {item.status && (
                                                    <span className="tgp-gsearch-status">
                                                        {item.status}
                                                    </span>
                                                )}

                                                <i
                                                    className="bi bi-arrow-return-left text-muted"
                                                    style={{ fontSize: '0.75rem' }}
                                                ></i>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="tgp-gsearch-footer">
                        <span>
                            <kbd className="bg-white border text-dark px-1">↑↓</kbd> Navigate  
                            <kbd className="bg-white border text-dark px-1">Enter</kbd> Open
                        </span>
                        <span>
                            <kbd className="bg-white border text-dark px-1">Esc</kbd> Close
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;