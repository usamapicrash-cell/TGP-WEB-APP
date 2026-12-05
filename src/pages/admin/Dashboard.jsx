import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
<<<<<<< HEAD
    AreaChart, Area, ResponsiveContainer,
    PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid,
    LineChart, Line,
=======
    AreaChart, Area, ResponsiveContainer, BarChart, Bar,
    PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid,
    LineChart, Line
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
} from 'recharts';
import api from '../../api/axios'; // Aapka axios instance

const QB_COLORS = {
    green: '#2ca01c',
    blue: '#0077c5',
    orange: '#ed6a10',
    grey: '#d1d1d1',
    dark: '#393a3d',
    red: '#d52b1e',
<<<<<<< HEAD
    purple: '#8d10ee',
};

const BRAND_BLUE = 'var(--primary-blue, #0077c5)';
const BRAND_NAVY = '#34497e';
const BRAND_TINT = 'rgba(43, 58, 103, 0.08)';
const DARK_TEXT = '#393a3d';

const RANGES = [
    { key: 'today', label: 'Today' },
    { key: 'this_week', label: 'Week' },
    { key: 'this_month', label: 'Month' },
    { key: 'custom', label: 'Custom' },
];

const num = (v) => parseFloat(String(v ?? '0').replace(/,/g, '')) || 0;

const getInitials = (name) =>
    (name || '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

// Appointment se glazier ka naam nikalna (original logic)
const getGlazierDisplay = (app) => {
    const gjob = app.gjob || app.lead?.gjob || {};
    if (gjob.glaziers && Array.isArray(gjob.glaziers) && gjob.glaziers.length > 0) {
        const names = gjob.glaziers.map((g) => g.name).filter(Boolean);
        if (names.length > 0) return names.join(', ');
    } else if (gjob.glazier && gjob.glazier.name) {
        return gjob.glazier.name;
    } else if (app.glazier && typeof app.glazier === 'string') {
        return app.glazier;
    }
    return 'Not Assigned';
};

/* ============================================================
   Small pieces
   ============================================================ */
const Skeleton = ({ style }) => <div className="skeleton-box" style={style} />;
=======
    purple: '#8d10ee'
};

const statsData = [{ v: 40 }, { v: 70 }, { v: 50 }, { v: 90 }, { v: 60 }, { v: 80 }, { v: 100 }];

const SkeletonBase = ({ style }) => (
    <div className="skeleton-loader" style={{ backgroundColor: '#e2e8f0', borderRadius: '8px', ...style }} />
);
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
<<<<<<< HEAD
            <div className="db-tooltip">
                {label && <div className="fw-bold">{label}</div>}
                <div style={{ color: payload[0].color || payload[0].fill }}>
                    {payload[0].name}: {payload[0].value}
                </div>
=======
            <div className="custom-tooltip shadow-sm" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '10px 12px' }}>
                {label && <p className="mb-1 fw-bold small">{label}</p>}
                <p className="mb-0 small" style={{ color: payload[0].color || payload[0].fill }}>
                    {payload[0].name}: {payload[0].value}
                </p>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
            </div>
        );
    }
    return null;
};

<<<<<<< HEAD
// Icon ke gird progress ring
const RingIcon = ({ color, icon, percent }) => {
    const r = 19;
    const c = 2 * Math.PI * r;
    const p = percent === null || percent === undefined ? 0 : Math.max(0, Math.min(100, percent));
    return (
        <span className="db-ring">
            <svg width="46" height="46" viewBox="0 0 46 46">
                <circle cx="23" cy="23" r={r} fill="none" stroke={`${color}22`} strokeWidth="4" />
                <circle
                    cx="23" cy="23" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c - (c * p) / 100}
                    transform="rotate(-90 23 23)" style={{ transition: 'stroke-dashoffset .6s ease' }}
                />
            </svg>
            <i className={`bi ${icon}`} style={{ color }}></i>
        </span>
    );
};

const StatTile = ({ title, amount, subtext, color, icon, percent, onClick }) => (
    <button type="button" className="db-stat" onClick={onClick} title="View details">
        <RingIcon color={color} icon={icon} percent={percent} />
        <span className="db-stat-body">
            <span className="db-stat-title">{title}</span>
            <span className="db-stat-value">{amount}</span>
            <span className="db-stat-sub">{subtext}</span>
        </span>
        <i className="bi bi-chevron-right db-stat-go"></i>
    </button>
);

const MiniEmpty = ({ icon, text }) => (
    <div className="db-mini-empty">
        <span><i className={`bi ${icon}`}></i></span>
        <small>{text}</small>
    </div>
);

const DonutCard = ({ title, data, totalTitle, totalValue }) => (
    <div className="db-card">
        <div className="db-card-head">
            <span className="db-card-title">{title}</span>
            <span className="db-mini-chip">{totalValue} {totalTitle}</span>
        </div>
        <div className="db-donut-body">
            <div className="db-donut">
                {totalValue > 0 ? (
                    <PieChart width={104} height={104}>
                        <Tooltip content={<CustomTooltip />} />
                        <Pie
                            data={data} innerRadius={34} outerRadius={49} paddingAngle={data.length > 1 ? 3 : 0}
                            cornerRadius={4} dataKey="value" stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} style={{ outline: 'none' }} />
                            ))}
                        </Pie>
                    </PieChart>
                ) : (
                    <div className="db-donut-empty" />
                )}
                <span className="db-donut-total">{totalValue}</span>
            </div>
            <div className={`db-legend ${data.length > 5 ? 'scroll' : ''}`}>
                {data.length === 0 && <span className="db-muted">No data</span>}
                {data.map((item, i) => (
                    <div key={i} className="db-legend-row">
                        <span className="db-legend-name text-truncate">
                            <i style={{ backgroundColor: item.color }} />
                            {item.name}
                        </span>
                        <span className="db-legend-val">
                            {item.value}
                            <em>{totalValue > 0 ? `${Math.round((item.value / totalValue) * 100)}%` : '0%'}</em>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

/* ============================================================
   Page
   ============================================================ */
=======
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
const AdminDashboard = () => {
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filterRange, setFilterRange] = useState('this_month');
    const [customDates, setCustomDates] = useState({ startDate: '', endDate: '' });
    const [activeDetailModal, setActiveDetailModal] = useState(null);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                range: filterRange,
                start_date: filterRange === 'custom' ? customDates.startDate : undefined,
                end_date: filterRange === 'custom' ? customDates.endDate : undefined,
            };

<<<<<<< HEAD
            const response = await api.get('/dashboard-data', { params });
            if (response.data.success) {
                setDashboardData(response.data.data);
            } else {
                throw new Error(response.data.message || 'Something went wrong');
            }
        } catch (err) {
            setError(err.message || 'Failed to connect to server');
=======
            const response = await api.get('/dashboard-data', { params }); 
            if (response.data.success) {
                setDashboardData(response.data.data);
            } else {
                throw new Error(response.data.message || "Something went wrong");
            }
        } catch (err) {
            setError(err.message || "Failed to connect to server");
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
        } finally {
            setLoading(false);
        }
    }, [filterRange, customDates]);

    useEffect(() => {
        if (filterRange !== 'custom' || (customDates.startDate && customDates.endDate)) {
            fetchDashboardData();
        }
    }, [fetchDashboardData, filterRange, customDates]);

<<<<<<< HEAD
    /* ---------------- Error ---------------- */
    if (error) {
        return (
            <div className="db-page d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
                <div className="db-error">
                    <div className="db-empty-icon"><i className="bi bi-exclamation-octagon" style={{ color: QB_COLORS.red }}></i></div>
                    <div className="fw-bold" style={{ color: DARK_TEXT }}>Connection error</div>
                    <small className="text-muted d-block mb-3">{error}</small>
                    <button type="button" className="db-btn primary" onClick={fetchDashboardData}>
                        <i className="bi bi-arrow-clockwise"></i> Retry
                    </button>
                </div>
                <PageStyles />
=======
    const MiniStatsCard = ({ title, amount, subtext, color, chartType = "bar", onClick }) => (
        <div 
            className="card border-0 shadow-sm bg-white h-100 overflow-hidden stats-card-hover"
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
        >
            <div className="p-3 pb-1">
                <div className="d-flex justify-content-between align-items-center">
                    <p className="text-muted small fw-bold mb-1 text-uppercase">{title}</p>
                    <span className="badge bg-light text-dark x-small" style={{ fontSize: '9px' }}>Details <i className="bi bi-chevron-right"></i></span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                    <div>
                        <h3 className="fw-bold mb-0 fs-4 fs-md-3" style={{ color: QB_COLORS.dark }}>{amount}</h3>
                        <span className="text-muted x-small">{subtext}</span>
                    </div>
                    <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '42px', height: '42px', background: `${color}15` }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: color }}></div>
                    </div>
                </div>
            </div>
            <div style={{ width: '100%', height: '65px', marginTop: '5px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    {chartType === "bar" ? (
                        <BarChart data={statsData}>
                            <Bar dataKey="v" fill={color} radius={[6, 6, 0, 0]} barSize={12} />
                        </BarChart>
                    ) : (
                        <AreaChart data={statsData}>
                            <defs>
                                <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="v" stroke={color} fill={`url(#gradient-${title})`} strokeWidth={3} dot={false} />
                        </AreaChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
    );

    const DataDonut = ({ title, data, totalTitle, totalValue }) => (
        <div className="card border shadow-sm h-100 bg-white">
            <div className="card-body p-3">
                <h6 className="text-muted small fw-bold text-uppercase mb-3">{title}</h6>
                <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-sm-start mb-3 gap-3">
                    <div style={{ width: '100px', height: '100px' }} className="flex-shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Tooltip content={<CustomTooltip />} />
                                <Pie data={data} innerRadius={30} outerRadius={45} paddingAngle={3} dataKey="value">
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} style={{ outline: 'none' }} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div>
                        <h3 className="fw-bold mb-0 fs-4">{totalValue}</h3>
                        <p className="text-muted x-small mb-0">{totalTitle}</p>
                    </div>
                </div>
                {data.map((item, i) => (
                    <div key={i} className="d-flex justify-content-between align-items-center mb-2">
                        <span className="x-small text-muted text-truncate me-2" style={{ maxWidth: '150px' }}>
                            <i className="bi bi-circle-fill me-1" style={{ color: item.color, fontSize: '7px' }}></i>
                            {item.name}
                        </span>
                        <span className="x-small fw-bold">{item.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );

    if (error) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center px-3" style={{ minHeight: '80vh' }}>
                <div className="text-center p-4 p-md-5 bg-white shadow-sm rounded-4 w-100" style={{ maxWidth: '400px' }}>
                    <i className="bi bi-exclamation-octagon text-danger display-4"></i>
                    <h5 className="mt-3 fw-bold">Connection Error</h5>
                    <p className="text-muted small mb-4">{error}</p>
                    <button className="btn btn-primary px-4 rounded-pill" onClick={fetchDashboardData}>
                        <i className="bi bi-arrow-clockwise me-1"></i> Retry
                    </button>
                </div>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
            </div>
        );
    }

<<<<<<< HEAD
    /* ---------------- Initial skeleton ---------------- */
    if (loading && !dashboardData) {
        return (
            <div className="db-page container-fluid px-3 py-3 px-md-4">
                <Skeleton style={{ width: '220px', height: '26px', marginBottom: '16px' }} />
                <div className="db-stats mb-3">
                    {[1, 2, 3, 4].map((i) => <Skeleton key={i} style={{ height: '82px', borderRadius: '18px' }} />)}
                </div>
                <div className="db-grid-3 mb-3">
                    {[1, 2, 3].map((i) => <Skeleton key={i} style={{ height: '180px', borderRadius: '18px' }} />)}
                </div>
                <Skeleton style={{ height: '200px', borderRadius: '18px' }} />
                <PageStyles />
=======
    if (loading && !dashboardData) {
        return (
            <div className="container-fluid p-2 p-md-4">
                <SkeletonBase style={{ width: '200px', height: '30px', marginBottom: '20px' }} />
                <div className="row g-3 mb-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="col-12 col-sm-6 col-xl-3">
                            <SkeletonBase style={{ width: '100%', height: '140px' }} />
                        </div>
                    ))}
                </div>
                <div className="row g-3 mb-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="col-12 col-md-6 col-lg-4">
                            <SkeletonBase style={{ width: '100%', height: '250px' }} />
                        </div>
                    ))}
                </div>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
            </div>
        );
    }

    const stats = dashboardData?.stats || {};
<<<<<<< HEAD

    const leadData =
        dashboardData?.regionData?.map((item) => ({
            name: item.name,
            value: parseInt(item.value),
            color: item.color,
        })) || [];
    const totalLeads = leadData.reduce((acc, curr) => acc + curr.value, 0);

    const woColors = [QB_COLORS.orange, QB_COLORS.purple, QB_COLORS.blue, QB_COLORS.green];
    const workOrderData =
        dashboardData?.woStages?.map((stage, idx) => ({
            name: stage.stage,
            value: parseInt(stage.count),
            color: woColors[idx % woColors.length],
        })) || [];
=======
    
    const leadData = dashboardData?.regionData?.map(item => ({
        name: item.name,
        value: parseInt(item.value),
        color: item.color
    })) || [];
    const totalLeads = leadData.reduce((acc, curr) => acc + curr.value, 0);

    const woColors = [QB_COLORS.orange, QB_COLORS.purple, QB_COLORS.blue, QB_COLORS.green];
    const workOrderData = dashboardData?.woStages?.map((stage, idx) => ({
        name: stage.stage,
        value: parseInt(stage.count),
        color: woColors[idx % woColors.length]
    })) || [];
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
    const totalWO = workOrderData.reduce((acc, curr) => acc + curr.value, 0);

    const recentInvoices = dashboardData?.recentInvoices || [];
    const appointments = dashboardData?.appointments || [];
<<<<<<< HEAD
    const topProducts = dashboardData?.topProducts || [];
    const latestPO = dashboardData?.latestPO || [];
    const totalSales = Math.max(1, topProducts.reduce((a, p) => a + num(p.sales), 0));

    // Rings ke %
    const contract = num(stats.contract_total);
    const invoicedPct = contract > 0 ? 100 : 0;
    const receivedPct = contract > 0 ? (num(stats.total_collected) / contract) * 100 : 0;
    const outstandingPct = contract > 0 ? (num(stats.remaining_balance) / contract) * 100 : 0;
    const ratePct = num(stats.collected_percentage);

    const today = new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

    return (
        <div className={`db-page container-fluid px-3 py-3 px-md-4 ${loading ? 'db-dim' : ''}`}>
            {/* ---------------- Header ---------------- */}
            <div className="db-head mb-3">
                <div>
                    <h5 className="fw-bold mb-0" style={{ color: DARK_TEXT }}>Business Overview</h5>
                    <p className="text-muted mb-0" style={{ fontSize: '.76rem' }}>
                        {getGreeting()} <span className="db-dot">•</span> {today}
                    </p>
                </div>

                <div className="db-controls">
                    <div className="db-segment">
                        {RANGES.map((r) => (
                            <button
                                key={r.key}
                                type="button"
                                className={`db-seg-btn ${filterRange === r.key ? 'active' : ''}`}
                                onClick={() => setFilterRange(r.key)}
                            >
                                {r.label}
=======
    console.log(appointments);

    return (
        <div className="container-fluid p-2 p-md-4 overflow-hidden" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <div className="mb-4 border-bottom pb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <h3 className="fw-bold mb-0 fs-4 fs-md-3" style={{ color: QB_COLORS.dark }}>Business Overview</h3>
                    <p className="text-muted small mb-0">Real-time Financial & Operational Insights</p>
                </div>

                <div className="d-flex align-items-center flex-wrap gap-2">
                    <div className="btn-group shadow-sm bg-white rounded-3 p-1 border">
                        {['today', 'this_week', 'this_month', 'custom'].map((rangeKey) => (
                            <button
                                key={rangeKey}
                                className={`btn btn-sm ${filterRange === rangeKey ? 'btn-primary text-white fw-bold' : 'btn-light text-secondary'}`}
                                onClick={() => setFilterRange(rangeKey)}
                                style={{ borderRadius: '6px', fontSize: '11px', textTransform: 'capitalize' }}
                            >
                                {rangeKey.replace('_', ' ')}
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                            </button>
                        ))}
                    </div>

                    {filterRange === 'custom' && (
<<<<<<< HEAD
                        <div className="db-dates">
                            <input
                                type="date"
                                value={customDates.startDate}
                                onChange={(e) => setCustomDates((prev) => ({ ...prev, startDate: e.target.value }))}
                            />
                            <span>to</span>
                            <input
                                type="date"
                                value={customDates.endDate}
                                onChange={(e) => setCustomDates((prev) => ({ ...prev, endDate: e.target.value }))}
=======
                        <div className="d-flex align-items-center gap-1 bg-white p-1 rounded-3 border shadow-sm">
                            <input
                                type="date"
                                className="form-control form-control-sm border-0"
                                value={customDates.startDate}
                                onChange={(e) => setCustomDates(prev => ({ ...prev, startDate: e.target.value }))}
                                style={{ fontSize: '11px' }}
                            />
                            <span className="text-muted x-small">to</span>
                            <input
                                type="date"
                                className="form-control form-control-sm border-0"
                                value={customDates.endDate}
                                onChange={(e) => setCustomDates(prev => ({ ...prev, endDate: e.target.value }))}
                                style={{ fontSize: '11px' }}
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                            />
                        </div>
                    )}

<<<<<<< HEAD
                    <button type="button" className="db-icon-btn" onClick={fetchDashboardData} disabled={loading} title="Refresh">
                        <i className={`bi bi-arrow-clockwise ${loading ? 'db-spin' : ''}`}></i>
                    </button>
                    <button type="button" className="db-btn primary" onClick={() => navigate('/admin/reports')}>
                        <i className="bi bi-bar-chart-line"></i> <span>Reports</span>
=======
                    <button
                        className="btn text-white fw-semibold px-3 py-2 shadow-sm"
                        style={{ backgroundColor: '#34497e', borderRadius: '10px', border: 'none' }}
                        onClick={() => navigate('/admin/reports')}
                    >
                        <i className="bi bi-bar-chart-line me-2"></i>Reports
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                    </button>
                </div>
            </div>

<<<<<<< HEAD
            {/* ---------------- Stat tiles ---------------- */}
            <div className="db-stats mb-3">
                <StatTile
                    title="Invoiced"
                    amount={`$${stats.contract_total || '0.00'}`}
                    subtext="Total contracts"
                    color={QB_COLORS.blue}
                    icon="bi-receipt"
                    percent={invoicedPct}
                    onClick={() => setActiveDetailModal({ type: 'invoiced', title: 'Invoiced Contracts' })}
                />
                <StatTile
                    title="Received"
                    amount={`$${stats.total_collected || '0.00'}`}
                    subtext="Collected amount"
                    color={QB_COLORS.green}
                    icon="bi-cash-coin"
                    percent={receivedPct}
                    onClick={() => setActiveDetailModal({ type: 'received', title: 'Collected Amount Details' })}
                />
                <StatTile
                    title="Outstanding"
                    amount={`$${stats.remaining_balance || '0.00'}`}
                    subtext="Pending balance"
                    color={QB_COLORS.red}
                    icon="bi-hourglass-split"
                    percent={outstandingPct}
                    onClick={() => setActiveDetailModal({ type: 'outstanding', title: 'Outstanding Balances' })}
                />
                <StatTile
                    title="Collection rate"
                    amount={`${stats.collected_percentage || 0}%`}
                    subtext="Success margin"
                    color={BRAND_NAVY}
                    icon="bi-graph-up-arrow"
                    percent={ratePct}
                    onClick={() => setActiveDetailModal({ type: 'rate', title: 'Collection Performance' })}
                />
            </div>

            {/* ---------------- Donuts + Top products ---------------- */}
            <div className="db-grid-3 mb-3">
                <DonutCard title="Lead sources" totalTitle="leads" totalValue={totalLeads} data={leadData} />
                <DonutCard title="Work order stages" totalTitle="jobs" totalValue={totalWO} data={workOrderData} />

                <div className="db-card">
                    <div className="db-card-head">
                        <span className="db-card-title">Top products</span>
                        <span className="db-mini-chip">{topProducts.length} items</span>
                    </div>
                    <div className="db-products">
                        {topProducts.length === 0 && <MiniEmpty icon="bi-box-seam" text="No sales yet" />}
                        {topProducts.slice(0, 5).map((product, i) => {
                            const share = Math.round((num(product.sales) / totalSales) * 100);
                            return (
                                <div key={i} className="db-product">
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <span className="db-product-name text-truncate">
                                            <b>{i + 1}</b>{product.name}
                                        </span>
                                        <span className="db-product-sales">
                                            {product.sales} sold <em>{share}%</em>
                                        </span>
                                    </div>
                                    <div className="db-bar">
                                        <span style={{ width: `${share}%` }} />
                                    </div>
                                </div>
                            );
                        })}
=======
            {/* Top Stats Cards */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                    <MiniStatsCard
                        title="Invoiced"
                        amount={`$${stats.contract_total || '0.00'}`}
                        subtext="Total Contracts"
                        color={QB_COLORS.blue}
                        chartType="bar"
                        onClick={() => setActiveDetailModal({ type: 'invoiced', title: 'Invoiced Contracts' })}
                    />
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                    <MiniStatsCard
                        title="Received"
                        amount={`$${stats.total_collected || '0.00'}`}
                        subtext="Collected Amount"
                        color={QB_COLORS.green}
                        chartType="area"
                        onClick={() => setActiveDetailModal({ type: 'received', title: 'Collected Amount Details' })}
                    />
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                    <MiniStatsCard
                        title="Outstanding"
                        amount={`$${stats.remaining_balance || '0.00'}`}
                        subtext="Pending Balance"
                        color={QB_COLORS.red}
                        chartType="bar"
                        onClick={() => setActiveDetailModal({ type: 'outstanding', title: 'Outstanding Balances' })}
                    />
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                    <MiniStatsCard
                        title="Collection Rate"
                        amount={`${stats.collected_percentage || 0}%`}
                        subtext="Success Margin"
                        color={QB_COLORS.dark}
                        chartType="area"
                        onClick={() => setActiveDetailModal({ type: 'rate', title: 'Collection Performance' })}
                    />
                </div>
            </div>

            {/* Middle Donut & Top Products Cards */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-md-6 col-lg-4">
                    <DataDonut
                        title="Lead Sources"
                        totalTitle="Total Leads"
                        totalValue={totalLeads}
                        data={leadData}
                    />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                    <DataDonut
                        title="Work Order Stages"
                        totalTitle="Active Jobs"
                        totalValue={totalWO}
                        data={workOrderData}
                    />
                </div>
                <div className="col-12 col-md-12 col-lg-4">
                    <div className="card border shadow-sm p-3 bg-white h-100">
                        <h6 className="text-muted small fw-bold text-uppercase mb-3">Top Products</h6>
                        {dashboardData?.topProducts?.map((product, i) => (
                            <div key={i} className="mb-3">
                                <div className="d-flex justify-content-between x-small fw-bold mb-1">
                                    <span className="text-truncate me-2">{product.name}</span>
                                    <span className="flex-shrink-0">{product.sales} sold</span>
                                </div>
                                <div className="progress" style={{ height: '8px' }}>
                                    <div
                                        className="progress-bar rounded-pill"
                                        style={{ width: `${Math.min(100, product.sales * 10)}%`, backgroundColor: QB_COLORS.blue }}
                                    ></div>
                                </div>
                            </div>
                        ))}
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                    </div>
                </div>
            </div>

<<<<<<< HEAD
            {/* ---------------- Upcoming schedule (full width) ---------------- */}
            <div className="db-card mb-3">
                <div className="db-card-head">
                    <div className="d-flex align-items-center gap-2">
                        <span className="db-head-icon"><i className="bi bi-calendar3"></i></span>
                        <div>
                            <div className="db-card-title big">Upcoming schedule</div>
                            <div className="db-card-sub">Next 7 days overview</div>
                        </div>
                    </div>
                    <span className="db-mini-chip">{appointments.length} planned</span>
                </div>

                {appointments.length > 0 && (
                    <div className="db-sch-head">
                        <div>Date &amp; time</div>
                        <div>Client / project</div>
                        <div className="db-c-glazier">Glazier</div>
                        <div>Type</div>
                        <div className="text-end">Status</div>
                    </div>
                )}

                <div className="db-sch-body">
                    {appointments.length === 0 && (
                        <MiniEmpty icon="bi-calendar-check" text="Nothing scheduled for the next 7 days" />
                    )}

                    {appointments.map((app, i) => {
                        const gjob = app.gjob || app.lead?.gjob || {};
                        const lead = app.lead || {};
                        const isActualJob = gjob.status === 'job';
                        const jobId = isActualJob ? gjob.id : app.job_id;
                        const leadId = app.lead_id || app.lead?.id;
                        const displayId = lead.order_no ? `#${lead.order_no}` : '';
                        const glazierDisplay = getGlazierDisplay(app);
                        const isSite = app.type === 'site_visit';
                        const isPending = !app.status || app.status === 'pending';

                        const handleRowClick = () => {
                            if (isActualJob) {
                                navigate(`/admin/work-orders/${jobId}`);
                            } else if (leadId) {
                                navigate(`/admin/leads/${leadId}`);
                            } else {
                                console.warn('No Job ID or Lead ID found for this appointment.');
                            }
                        };

                        return (
                            <div
                                key={app.id || i}
                                className="db-sch-row"
                                onClick={handleRowClick}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRowClick();
                                }}
                            >
                                <div className="db-sch-when">
                                    <span className={`db-sch-date ${app.is_today ? 'today' : ''}`}>
                                        {app.is_today ? 'Today' : app.date}
                                    </span>
                                    <span className="db-sch-time"><i className="bi bi-clock"></i> {app.time}</span>
                                </div>

                                <div className="db-sch-client">
                                    <span className="db-sch-name text-truncate">{app.client || lead.client_name || 'N/A'}</span>
                                    <span className="db-sch-title text-truncate">
                                        {app.title} {displayId && <b>{displayId}</b>}
                                    </span>
                                </div>

                                <div className="db-c-glazier db-sch-glazier" title={glazierDisplay}>
                                    <span className="db-avatar">
                                        {getInitials(glazierDisplay.split(',')[0]) || <i className="bi bi-person"></i>}
                                    </span>
                                    <span className="text-truncate">{glazierDisplay}</span>
                                </div>

                                <div>
                                    <span className={`db-pill ${isSite ? 'site' : 'install'}`}>
                                        <i className={`bi ${isSite ? 'bi-geo-alt' : 'bi-tools'}`}></i>
                                        {isSite ? 'Site' : 'Install'}
                                    </span>
                                </div>

                                <div className="text-end">
                                    <span className={`db-status ${isPending ? 'pending' : 'done'}`}>
                                        <i></i>
                                        {app.status ? app.status : 'pending'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ---------------- Invoices + POs (barabar height) ---------------- */}
            <div className="db-grid-pair">
                <div className="db-card">
                    <div className="db-card-head">
                        <span className="db-card-title">Recent invoices (due)</span>
                        <span className="db-mini-chip warn">{recentInvoices.length} unpaid</span>
                    </div>
                    <div className="db-spark">
                        <ResponsiveContainer width="100%" height={52}>
                            <AreaChart data={dashboardData?.chartData}>
                                <defs>
                                    <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={QB_COLORS.blue} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={QB_COLORS.blue} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="month" hide />
                                <YAxis hide />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="invoices" name="Invoices" stroke={QB_COLORS.blue} fill="url(#invGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="db-list">
                        {recentInvoices.length === 0 && <MiniEmpty icon="bi-receipt" text="No due invoices" />}
                        {recentInvoices.map((inv, i) => (
                            <div key={i} className="db-li">
                                <span className="db-li-icon" style={{ color: QB_COLORS.blue, backgroundColor: `${QB_COLORS.blue}15` }}>
                                    <i className="bi bi-receipt"></i>
                                </span>
                                <div className="db-li-main">
                                    <span className="db-li-title text-truncate">{inv.lead?.client_name || 'Unknown client'}</span>
                                    <span className="db-li-sub">{inv.invoice_number}</span>
                                </div>
                                <div className="text-end flex-shrink-0">
                                    <span className="db-li-amt">${inv.total_amount || '0.00'}</span>
                                    <span className="db-li-tag warn">{inv.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="db-card">
                    <div className="db-card-head">
                        <span className="db-card-title">Latest purchase orders</span>
                        <span className="db-mini-chip">{latestPO.length} pending</span>
                    </div>
                    <div className="db-spark">
                        <ResponsiveContainer width="100%" height={52}>
                            <LineChart data={dashboardData?.chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="month" hide />
                                <YAxis hide />
                                <Tooltip content={<CustomTooltip />} />
                                <Line type="monotone" dataKey="po" name="POs" stroke={QB_COLORS.orange} strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="db-list">
                        {latestPO.length === 0 && <MiniEmpty icon="bi-cart-check" text="No pending POs" />}
                        {latestPO.map((po, i) => (
                            <div key={i} className="db-li">
                                <span className="db-li-icon" style={{ color: QB_COLORS.orange, backgroundColor: `${QB_COLORS.orange}15` }}>
                                    <i className="bi bi-cart"></i>
                                </span>
                                <div className="db-li-main">
                                    <span className="db-li-title text-truncate">{po.supplier?.name || 'Unknown supplier'}</span>
                                    <span className="db-li-sub">#{po.po_number}</span>
                                </div>
                                <div className="text-end flex-shrink-0">
                                    <span className="db-li-amt">${po.total}</span>
                                    <span className={`db-li-tag ${po.payment_status === 'PENDING' ? 'warn' : 'bad'}`}>
                                        {po.payment_status}
                                    </span>
                                </div>
                            </div>
                        ))}
=======
            {/* Schedule Section */}
            <div className="row g-3 mb-4">
                <div className="col-12">
                    <div className="card border-0 shadow-sm bg-white" style={{ borderRadius: '12px' }}>
                        <div className="card-body p-2 p-md-4">
                            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                                <div>
                                    <h6 className="fw-bold text-dark mb-1">
                                        <i className="bi bi-calendar3 text-primary me-2"></i>
                                        Upcoming Schedule
                                    </h6>
                                    <p className="text-muted small mb-0">Next 7 days overview</p>
                                </div>
                                <span className="badge bg-primary-light text-primary px-3 py-2" style={{ backgroundColor: '#e3f2fd' }}>
                                    {appointments.length} Planned Events
                                </span>
                            </div>

                            <div className="table-responsive w-100 style-scroll">
                                <table className="table align-middle mb-0" style={{ width: '100%', minWidth: '500px' }}>
                                    <thead>
                                        <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            <th className="border-0 text-muted ps-0">Date & Time</th>
                                            <th className="border-0 text-muted">Client / Project</th>
                                            <th className="border-0 text-muted">Assigned Glazier</th>
                                            <th className="border-0 text-muted">Type</th>
                                            <th className="border-0 text-muted text-end pe-0">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.length > 0 ? (
                                            appointments.map((app, i) => {
                                                console.log(app);
                                                const gjob = app.gjob || app.lead?.gjob || {};
                                                const lead = app.lead || {};
                                                const isActualJob = gjob.status === 'job';
                                                const jobId = isActualJob ? gjob.id : app.job_id;
                                                const leadId = app.lead_id || app.lead?.id;
                                                const displayId = lead.order_no ? `#${lead.order_no}` : '';

                                                // --- Dynamic Glaziers Name & Initials Extractor ---
                                                let glazierDisplay = 'Not Assigned';
                                                let initialLetters = 'UN';

                                                // 1. Check if glaziers array exists & has items
                                                if (gjob.glaziers && Array.isArray(gjob.glaziers) && gjob.glaziers.length > 0) {
                                                    const names = gjob.glaziers.map(g => g.name).filter(Boolean);
                                                    if (names.length > 0) {
                                                        glazierDisplay = names.join(', ');
                                                        initialLetters = names[0].split(' ').map(n => n[0]).join('').toUpperCase();
                                                    }
                                                } 
                                                // 2. Fallback to single glazier object
                                                else if (gjob.glazier && gjob.glazier.name) {
                                                    glazierDisplay = gjob.glazier.name;
                                                    initialLetters = glazierDisplay.split(' ').map(n => n[0]).join('').toUpperCase();
                                                } 
                                                // 3. Fallback if backend passed app.glazier string directly
                                                else if (app.glazier && typeof app.glazier === 'string') {
                                                    glazierDisplay = app.glazier;
                                                    const firstName = app.glazier.split(',')[0].trim();
                                                    if (firstName !== 'Not Set' && firstName !== 'Not Assigned') {
                                                        initialLetters = firstName.split(' ').map(n => n[0]).join('').toUpperCase();
                                                    }
                                                }

                                                const handleRowClick = () => {
                                                    if (isActualJob) {
                                                        navigate(`/admin/work-orders/${jobId}`);
                                                    } else if (leadId) {
                                                        navigate(`/admin/leads/${leadId}`);
                                                    } else {
                                                        console.warn("No Job ID or Lead ID found for this appointment.");
                                                    }
                                                };

                                                return (
                                                    <tr 
                                                        key={app.id || i} 
                                                        onClick={handleRowClick}
                                                        className="border-bottom-0 clickable-row" 
                                                        style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                                                    >
                                                        <td className="ps-0 py-3">
                                                            <div className="d-flex align-items-center">
                                                                <div className="d-flex flex-column">
                                                                    <span className={`fw-bold small ${app.is_today ? 'text-primary' : 'text-dark'}`}>
                                                                        {app.is_today ? 'Today' : app.date}
                                                                    </span>
                                                                    <span className="text-muted" style={{ fontSize: '11px' }}>
                                                                        <i className="bi bi-clock me-1"></i>{app.time}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex flex-column" style={{ maxWidth: '140px' }}>
                                                                <span className="small fw-bold text-dark text-truncate">{app.client || lead.client_name || 'N/A'}</span>
                                                                <span className="text-muted text-truncate" style={{ fontSize: '11px' }}>
                                                                    {app.title} {displayId && <span className="ms-1 fw-medium text-primary">{displayId}</span>}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex align-items-center">
                                                                <span className="small text-dark fw-medium text-truncate" style={{ maxWidth: '130px' }} title={glazierDisplay}>
                                                                    {glazierDisplay}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span 
                                                                className={`badge rounded-pill ${app.type === 'site_visit' ? 'bg-info-light text-info' : 'bg-primary-light text-primary'}`} 
                                                                style={{ 
                                                                    padding: '4px 8px', 
                                                                    fontSize: '9px', 
                                                                    fontWeight: '600', 
                                                                    letterSpacing: '0.3px', 
                                                                    backgroundColor: app.type === 'site_visit' ? '#e1f5fe' : '#e8eaf6' 
                                                                }}
                                                            >
                                                                <i className={`bi ${app.type === 'site_visit' ? 'bi-geo-alt' : 'bi-tools'} me-1`}></i>
                                                                {app.type === 'site_visit' ? 'SITE' : 'INSTALL'}
                                                            </span>
                                                        </td>
                                                        <td className="text-end pe-0">
                                                            <span 
                                                                className={`fw-bold ${app.status === 'pending' ? 'text-warning' : 'text-success'}`} 
                                                                style={{ fontSize: '10px' }}
                                                            >
                                                                <i className="bi bi-circle-fill me-1" style={{ fontSize: '7px' }}></i>
                                                                {app.status ? app.status.toUpperCase() : 'PENDING'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4">
                                                    <p className="text-muted small mb-0">No upcoming tasks for the next 7 days.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                    </div>
                </div>
            </div>

<<<<<<< HEAD
            {/* ---------------- Stat detail modal ---------------- */}
            {activeDetailModal && (
                <div className="db-modal-wrap" onClick={() => setActiveDetailModal(null)}>
                    <div className="db-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div className="fw-bold" style={{ color: DARK_TEXT }}>{activeDetailModal.title}</div>
                            <button type="button" className="db-icon-btn" onClick={() => setActiveDetailModal(null)} title="Close">
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        <div className="db-modal-box">
                            <div className="d-flex justify-content-between mb-2">
                                <span className="db-muted">Applied filter</span>
                                <span className="fw-bold text-capitalize" style={{ fontSize: '.85rem' }}>{filterRange.replace('_', ' ')}</span>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span className="db-muted">Value</span>
                                <span className="fw-bold" style={{ fontSize: '.95rem', color: BRAND_NAVY }}>
                                    {activeDetailModal.type === 'invoiced' && `$${stats.contract_total || '0.00'}`}
                                    {activeDetailModal.type === 'received' && `$${stats.total_collected || '0.00'}`}
                                    {activeDetailModal.type === 'outstanding' && `$${stats.remaining_balance || '0.00'}`}
                                    {activeDetailModal.type === 'rate' && `${stats.collected_percentage || 0}%`}
                                </span>
                            </div>
                        </div>
                        <button type="button" className="db-btn primary w-100 mt-3" onClick={() => setActiveDetailModal(null)}>
                            Close
                        </button>
=======
            {/* Bottom Section */}
            <div className="row g-3">
                <div className="col-12 col-lg-7">
                    <div className="card border shadow-sm bg-white h-100">
                        <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="text-muted small fw-bold text-uppercase mb-0">Recent Invoices (DUE)</h6>
                            </div>
                            <div className="row align-items-center mb-3 g-2">
                                <div className="col-8 col-sm-7" style={{ height: '150px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={dashboardData?.chartData}>
                                            <defs>
                                                <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={QB_COLORS.blue} stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor={QB_COLORS.blue} stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                            <XAxis dataKey="month" hide />
                                            <YAxis hide />
                                            <Tooltip />
                                            <Area type="monotone" dataKey="invoices" stroke={QB_COLORS.blue} fill="url(#invGrad)" strokeWidth={3} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="col-4 col-sm-5 ps-2">
                                    <h3 className="fw-bold mb-0 fs-3">{recentInvoices.length}</h3>
                                    <p className="text-muted x-small mb-0">Unpaid Invoices</p>
                                </div>
                            </div>

                            {recentInvoices.map((inv, i) => (
                                <div key={i} className="d-flex justify-content-between align-items-center mb-2 border-bottom pb-1">
                                    <span className="x-small text-muted text-truncate me-2" style={{ maxWidth: '180px' }}>
                                        <i className="bi bi-receipt me-2" style={{color: QB_COLORS.blue}}></i>
                                        {inv.lead?.client_name || 'Unknown Client'} ({inv.invoice_number})
                                    </span>
                                    <div className="text-end flex-shrink-0">
                                        <span className="x-small fw-bold d-block">${inv.total_amount || '0.00'}</span>
                                        <span className="x-small text-warning" style={{fontSize: '9px'}}>{inv.status}</span>
                                    </div>
                                </div>
                            ))}
                            {recentInvoices.length === 0 && <p className="text-center text-muted small mt-2">No due invoices</p>}
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-5">
                    <div className="card border shadow-sm bg-white h-100">
                        <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="text-muted small fw-bold text-uppercase mb-0">Latest Purchase Orders</h6>
                            </div>
                            
                            <div className="mb-3" style={{ width: '100%', height: '100px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={dashboardData?.chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="month" hide />
                                        <YAxis hide />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="po" stroke="#ed6a10" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-2">
                                {dashboardData?.latestPO?.length > 0 ? (
                                    dashboardData.latestPO.map((po, i) => (
                                        <div key={i} className="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                                            <div className="d-flex flex-column text-truncate me-2">
                                                <span className="small fw-bold text-dark text-truncate">
                                                    {po.supplier?.name || 'Unknown Supplier'}
                                                </span>
                                                <span className="text-muted" style={{ fontSize: '10px' }}>
                                                    #{po.po_number}
                                                </span>
                                            </div>
                                            <div className="text-end flex-shrink-0">
                                                <span className="small fw-bold d-block">${po.total}</span>
                                                <span className={`badge ${po.payment_status === 'PENDING' ? 'bg-light-warning text-warning' : 'text-danger'}`} 
                                                      style={{ fontSize: '9px', padding: '2px 5px' }}>
                                                    {po.payment_status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-muted small mb-0">No pending POs found</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Detail Modal */}
            {activeDetailModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow rounded-4">
                            <div className="modal-header border-bottom-0">
                                <h6 className="modal-title fw-bold">{activeDetailModal.title}</h6>
                                <button type="button" className="btn-close" onClick={() => setActiveDetailModal(null)}></button>
                            </div>
                            <div className="modal-body py-2">
                                <div className="p-3 rounded bg-light">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="small text-muted">Applied Filter:</span>
                                        <span className="small fw-bold text-capitalize">{filterRange.replace('_', ' ')}</span>
                                    </div>
                                    <div className="d-flex justify-content-between">
                                        <span className="small text-muted">Value:</span>
                                        <span className="small fw-bold text-primary">
                                            {activeDetailModal.type === 'invoiced' && `$${stats.contract_total || '0.00'}`}
                                            {activeDetailModal.type === 'received' && `$${stats.total_collected || '0.00'}`}
                                            {activeDetailModal.type === 'outstanding' && `$${stats.remaining_balance || '0.00'}`}
                                            {activeDetailModal.type === 'rate' && `${stats.collected_percentage || 0}%`}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-top-0 pt-0">
                                <button className="btn btn-sm btn-secondary rounded-pill px-3" onClick={() => setActiveDetailModal(null)}>Close</button>
                            </div>
                        </div>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
                    </div>
                </div>
            )}

<<<<<<< HEAD
            <PageStyles />
=======
            <style>{`
                .x-small { font-size: 11px; }
                .card { border-radius: 12px; border: 1px solid #e5e7eb; transition: all 0.25s ease; }
                .card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.06) !important; }
                .progress { background-color: #eef2f7; border-radius: 20px; }
                .stats-card-hover:hover { cursor: pointer; }
                .custom-tooltip { animation: fadeIn 0.2s ease; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
                .skeleton-loader {
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite;
                }
                @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
            `}</style>
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
        </div>
    );
};

<<<<<<< HEAD
/* ============================================================
   STYLES
   ============================================================ */
const PageStyles = () => (
    <style>{`
        .db-page { background-color: #f8f9fa; }
        .db-page.db-dim .db-stats, .db-page.db-dim .db-grid-3, .db-page.db-dim .db-card { opacity: .65; transition: opacity .2s ease; }
        .db-muted { font-size: .75rem; color: #94a3b8; }
        .db-dot { color: #cbd5e1; margin: 0 4px; }

        /* ===== Header ===== */
        .db-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .db-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .db-segment { display: inline-flex; gap: 4px; padding: 3px; background: #eceff3; border-radius: 12px; }
        .db-seg-btn {
            border: 0; background: transparent; color: #6c757d; padding: 6px 14px; border-radius: 9px;
            font-size: .76rem; font-weight: 600; white-space: nowrap; transition: all .15s ease;
        }
        .db-seg-btn:hover:not(.active) { color: ${DARK_TEXT}; }
        .db-seg-btn.active { background: ${BRAND_NAVY}; color: #fff; box-shadow: 0 2px 6px rgba(43,58,103,.3); }
        .db-dates {
            display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 8px;
            background: #fff; border: 1.5px solid #e5e9f0; border-radius: 12px; font-size: .72rem; color: #94a3b8;
        }
        .db-dates input { border: 0; outline: 0; background: transparent; font-size: .75rem; color: ${DARK_TEXT}; width: 118px; }
        .db-icon-btn {
            width: 38px; height: 38px; border: 1.5px solid #e5e9f0; border-radius: 12px; background: #fff; color: #64748b;
            display: inline-flex; align-items: center; justify-content: center; font-size: .95rem; flex-shrink: 0;
        }
        .db-icon-btn:hover:not(:disabled) { background: #f1f3f5; color: ${DARK_TEXT}; }
        .db-icon-btn:disabled { opacity: .5; }
        .db-spin { animation: db-spin-a .8s linear infinite; }
        @keyframes db-spin-a { to { transform: rotate(360deg); } }
        .db-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 38px; padding: 0 16px;
            border-radius: 12px; border: 0; font-weight: 700; font-size: .8rem; white-space: nowrap;
            transition: transform .1s ease, filter .15s ease;
        }
        .db-btn.primary { background: ${BRAND_NAVY}; color: #fff; box-shadow: 0 6px 14px rgba(16,24,40,.14); }
        .db-btn.primary:hover { filter: brightness(1.1); }
        .db-btn:active { transform: scale(.98); }

        /* ===== Stat tiles ===== */
        .db-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .db-stat {
            position: relative; display: flex; align-items: center; gap: 14px; padding: 14px 16px; text-align: left;
            background: #fff; border: 1px solid #eef1f5; border-radius: 18px;
            box-shadow: 0 1px 2px rgba(16,24,40,.04), 0 6px 18px rgba(16,24,40,.04);
            transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
        }
        .db-stat:hover { transform: translateY(-2px); border-color: rgba(43,58,103,.2); box-shadow: 0 10px 26px rgba(16,24,40,.09); }
        .db-ring { position: relative; width: 46px; height: 46px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; }
        .db-ring svg { position: absolute; inset: 0; }
        .db-ring i { position: relative; font-size: 1.05rem; }
        .db-stat-body { display: flex; flex-direction: column; min-width: 0; flex: 1; }
        .db-stat-title { font-size: .64rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8; }
        .db-stat-value { font-size: clamp(1.1rem, 1.7vw, 1.4rem); font-weight: 700; color: ${DARK_TEXT}; line-height: 1.15; }
        .db-stat-sub { font-size: .68rem; color: #94a3b8; }
        .db-stat-go { font-size: .7rem; color: #cbd5e1; transition: transform .15s ease, color .15s ease; }
        .db-stat:hover .db-stat-go { color: ${BRAND_NAVY}; transform: translateX(2px); }

        /* ===== Cards ===== */
        .db-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .db-grid-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .db-grid-pair > .db-card { display: flex; flex-direction: column; }
        .db-card {
            background: #fff; border: 1px solid #eef1f5; border-radius: 18px; padding: 16px 18px; min-width: 0;
            box-shadow: 0 1px 2px rgba(16,24,40,.04), 0 8px 24px rgba(16,24,40,.05);
        }
        .db-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
        .db-card-title { font-size: .66rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8; }
        .db-card-title.big { font-size: .95rem; letter-spacing: 0; text-transform: none; color: ${DARK_TEXT}; font-weight: 700; line-height: 1.1; }
        .db-card-sub { font-size: .7rem; color: #94a3b8; margin-top: 2px; }
        .db-mini-chip {
            display: inline-flex; align-items: center; padding: 3px 11px; border-radius: 999px; white-space: nowrap;
            background: ${BRAND_TINT}; color: ${BRAND_NAVY}; font-size: .66rem; font-weight: 700;
        }
        .db-mini-chip.warn { background: #fef3c7; color: #b45309; }
        .db-head-icon {
            width: 36px; height: 36px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;
            background: ${BRAND_TINT}; color: ${BRAND_BLUE}; font-size: 1.05rem;
        }

        /* ===== Donut ===== */
        .db-donut-body { display: flex; align-items: center; gap: 18px; }
        .db-donut { position: relative; width: 104px; height: 104px; flex-shrink: 0; }
        .db-donut-empty { width: 104px; height: 104px; border-radius: 50%; border: 15px solid #f1f5f9; }
        .db-donut-total {
            position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none;
            font-size: 1.25rem; font-weight: 700; color: ${DARK_TEXT};
        }
        .db-legend { flex: 1; min-width: 0; }
        .db-legend.scroll { max-height: 104px; overflow-y: auto; }
        .db-legend-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 0; }
        .db-legend-name { display: inline-flex; align-items: center; gap: 8px; font-size: .76rem; color: #64748b; min-width: 0; }
        .db-legend-name i { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .db-legend-val { font-size: .78rem; font-weight: 700; color: ${DARK_TEXT}; white-space: nowrap; }
        .db-legend-val em { font-style: normal; font-size: .66rem; font-weight: 600; color: #94a3b8; margin-left: 6px; }

        /* ===== Top products ===== */
        .db-products { display: flex; flex-direction: column; gap: 12px; }
        .db-product-name { font-size: .8rem; font-weight: 600; color: ${DARK_TEXT}; min-width: 0; }
        .db-product-name b {
            display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-right: 8px;
            border-radius: 7px; background: ${BRAND_TINT}; color: ${BRAND_NAVY}; font-size: .64rem;
        }
        .db-product-sales { font-size: .7rem; font-weight: 700; color: #64748b; flex-shrink: 0; margin-left: 8px; }
        .db-product-sales em { font-style: normal; font-weight: 600; color: #94a3b8; margin-left: 4px; }
        .db-bar { height: 5px; background: #f1f5f9; border-radius: 10px; overflow: hidden; }
        .db-bar span { display: block; height: 100%; border-radius: 10px; background: linear-gradient(90deg, ${BRAND_NAVY}, #5b73ad); transition: width .4s ease; }

        /* ===== Schedule ===== */
        .db-sch-head, .db-sch-row {
            display: grid; align-items: center; column-gap: 16px;
            grid-template-columns: 120px minmax(160px, 1.6fr) minmax(140px, 1.2fr) 100px 100px;
        }
        .db-sch-head {
            padding: 9px 12px; background: #f8fafc; border-radius: 10px;
            font-size: .62rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8;
        }
        .db-sch-body { max-height: 320px; overflow-y: auto; margin-top: 4px; }
        .db-sch-body::-webkit-scrollbar { width: 5px; }
        .db-sch-body::-webkit-scrollbar-thumb { background: #cbd5e0; border-radius: 10px; }
        .db-sch-row { padding: 10px 12px; border-bottom: 1px solid #f1f4f8; cursor: pointer; border-radius: 10px; transition: background-color .15s ease; }
        .db-sch-row:last-child { border-bottom: 0; }
        .db-sch-row:hover { background: #f6f8fb; }
        .db-sch-row:focus-visible { outline: 2px solid ${BRAND_BLUE}; outline-offset: -2px; }
        .db-sch-when { display: flex; flex-direction: column; }
        .db-sch-date { font-size: .8rem; font-weight: 700; color: ${DARK_TEXT}; }
        .db-sch-date.today { color: ${BRAND_NAVY}; }
        .db-sch-time { font-size: .7rem; color: #94a3b8; }
        .db-sch-time i { margin-right: 3px; }
        .db-sch-client { display: flex; flex-direction: column; min-width: 0; }
        .db-sch-name { font-size: .84rem; font-weight: 600; color: ${DARK_TEXT}; }
        .db-sch-title { font-size: .72rem; color: #94a3b8; }
        .db-sch-title b { color: ${BRAND_NAVY}; margin-left: 4px; font-weight: 700; }
        .db-sch-glazier { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: .78rem; color: #64748b; }
        .db-avatar {
            width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0; font-size: .62rem; font-weight: 700;
            display: inline-flex; align-items: center; justify-content: center; background: ${BRAND_TINT}; color: ${BRAND_NAVY};
        }
        .db-pill {
            display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px;
            font-size: .62rem; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
        }
        .db-pill.site { background: #e1f5fe; color: #0288d1; }
        .db-pill.install { background: #e8eaf6; color: #3949ab; }
        .db-status { display: inline-flex; align-items: center; gap: 5px; font-size: .64rem; font-weight: 700; text-transform: uppercase; }
        .db-status i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
        .db-status.pending { color: ${QB_COLORS.orange}; }
        .db-status.done { color: ${QB_COLORS.green}; }

        /* ===== Lists (invoices / POs) ===== */
        .db-spark { margin: -4px -6px 8px; }
        .db-list { display: flex; flex-direction: column; flex: 1; max-height: 190px; overflow-y: auto; }
        .db-li { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid #f1f4f8; }
        .db-li:last-child { border-bottom: 0; }
        .db-li-icon {
            width: 32px; height: 32px; border-radius: 10px; flex-shrink: 0; font-size: .9rem;
            display: inline-flex; align-items: center; justify-content: center;
        }
        .db-li-main { display: flex; flex-direction: column; min-width: 0; flex: 1; }
        .db-li-title { font-size: .8rem; font-weight: 600; color: ${DARK_TEXT}; }
        .db-li-sub { font-size: .68rem; color: #94a3b8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .db-li-amt { display: block; font-size: .82rem; font-weight: 700; color: ${DARK_TEXT}; }
        .db-li-tag { display: inline-block; font-size: .58rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; }
        .db-li-tag.warn { color: ${QB_COLORS.orange}; }
        .db-li-tag.bad { color: ${QB_COLORS.red}; }

        /* ===== Empty / error / tooltip ===== */
        .db-mini-empty {
            flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
            padding: 22px 12px; text-align: center; color: #94a3b8;
        }
        .db-mini-empty span {
            width: 44px; height: 44px; border-radius: 50%; background: #f1f5f9; font-size: 1.15rem;
            display: inline-flex; align-items: center; justify-content: center;
        }
        .db-empty-icon {
            width: 56px; height: 56px; border-radius: 50%; background: #f1f5f9; color: #94a3b8;
            display: inline-flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 6px;
        }
        .db-error {
            text-align: center; padding: 28px 24px; background: #fff; border: 1px solid #eef1f5; border-radius: 18px;
            max-width: 380px; width: 100%; box-shadow: 0 8px 24px rgba(16,24,40,.06);
        }
        .db-tooltip {
            background: #fff; border: 1px solid #e5e9f0; border-radius: 10px; padding: 8px 10px; font-size: .74rem;
            box-shadow: 0 8px 20px rgba(16,24,40,.12);
        }

        /* ===== Modal ===== */
        .db-modal-wrap {
            position: fixed; inset: 0; z-index: 1050; background: rgba(15,23,42,.5); display: flex; align-items: center;
            justify-content: center; padding: 16px; animation: db-fade .15s ease;
        }
        .db-modal { width: 100%; max-width: 380px; background: #fff; border-radius: 18px; padding: 18px; box-shadow: 0 20px 50px rgba(0,0,0,.25); }
        .db-modal-box { background: #f8fafc; border: 1px solid #eef1f5; border-radius: 14px; padding: 14px; }
        @keyframes db-fade { from { opacity: 0; } to { opacity: 1; } }

        .skeleton-box {
            border-radius: 8px;
            background: linear-gradient(90deg, #eef1f4 25%, #e3e7eb 50%, #eef1f4 75%);
            background-size: 200% 100%;
            animation: db-shimmer 1.4s infinite;
        }
        @keyframes db-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

        /* ===== Laptop chhota ===== */
        @media (max-width: 1199.98px) {
            .db-stat { padding: 12px 12px; gap: 10px; }
            .db-stat-go { display: none; }
            .db-sch-head, .db-sch-row { grid-template-columns: 100px minmax(130px, 1.5fr) minmax(110px, 1fr) 90px 90px; column-gap: 12px; }
        }

        /* ===== Tablet ===== */
        @media (max-width: 991.98px) {
            .db-stats { grid-template-columns: repeat(2, 1fr); }
            .db-grid-3 { grid-template-columns: repeat(2, 1fr); }
            .db-grid-3 > :last-child { grid-column: 1 / -1; }
            .db-grid-pair { grid-template-columns: 1fr; }
        }

        /* ===== Mobile ===== */
        @media (max-width: 767.98px) {
            .db-page { padding-left: 10px !important; padding-right: 10px !important; }
            .db-controls { width: 100%; }
            .db-segment { flex: 1 1 100%; }
            .db-seg-btn { flex: 1; padding: 6px 4px; }
            .db-dates { flex: 1 1 100%; justify-content: space-between; }
            .db-dates input { width: 100%; min-width: 0; }
            .db-controls .db-btn { flex: 1; }
            .db-grid-3 { grid-template-columns: 1fr; }
            .db-card { padding: 14px; }

            .db-stats { gap: 8px; }
            .db-stat { padding: 10px; gap: 8px; border-radius: 16px; }
            .db-ring { width: 38px; height: 38px; }
            .db-ring svg { width: 38px; height: 38px; }
            .db-ring i { font-size: .9rem; }
            .db-stat-value { font-size: 1rem; }
            .db-stat-sub { display: none; }
            .db-donut-body { gap: 14px; }

            /* schedule: har row ek mini card */
            .db-sch-head { display: none; }
            .db-sch-body { max-height: none; }
            .db-sch-row {
                grid-template-columns: 1fr auto; row-gap: 6px; padding: 10px 4px;
                grid-template-areas:
                    "when   status"
                    "client client"
                    "glaz   type";
            }
            .db-sch-when { grid-area: when; flex-direction: row; align-items: baseline; gap: 8px; }
            .db-sch-row > :nth-child(2) { grid-area: client; }
            .db-sch-row > :nth-child(3) { grid-area: glaz; }
            .db-sch-row > :nth-child(4) { grid-area: type; justify-self: end; }
            .db-sch-row > :nth-child(5) { grid-area: status; }
            .db-c-glazier { display: flex; }
        }
    `}</style>
);

=======
>>>>>>> 6fb93815fa3830d5da25ca5922b20d466b84bdc9
export default AdminDashboard;