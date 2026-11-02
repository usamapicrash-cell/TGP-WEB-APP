import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AreaChart, Area, ResponsiveContainer, BarChart, Bar,
    PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid,
    LineChart, Line
} from 'recharts';
import api from '../../api/axios'; // Aapka axios instance

const QB_COLORS = {
    green: '#2ca01c',
    blue: '#0077c5',
    orange: '#ed6a10',
    grey: '#d1d1d1',
    dark: '#393a3d',
    red: '#d52b1e',
    purple: '#8d10ee'
};

const statsData = [{ v: 40 }, { v: 70 }, { v: 50 }, { v: 90 }, { v: 60 }, { v: 80 }, { v: 100 }];

const SkeletonBase = ({ style }) => (
    <div className="skeleton-loader" style={{ backgroundColor: '#e2e8f0', borderRadius: '8px', ...style }} />
);

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip shadow-sm" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '10px 12px' }}>
                {label && <p className="mb-1 fw-bold small">{label}</p>}
                <p className="mb-0 small" style={{ color: payload[0].color || payload[0].fill }}>
                    {payload[0].name}: {payload[0].value}
                </p>
            </div>
        );
    }
    return null;
};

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

            const response = await api.get('/dashboard-data', { params }); 
            if (response.data.success) {
                setDashboardData(response.data.data);
            } else {
                throw new Error(response.data.message || "Something went wrong");
            }
        } catch (err) {
            setError(err.message || "Failed to connect to server");
        } finally {
            setLoading(false);
        }
    }, [filterRange, customDates]);

    useEffect(() => {
        if (filterRange !== 'custom' || (customDates.startDate && customDates.endDate)) {
            fetchDashboardData();
        }
    }, [fetchDashboardData, filterRange, customDates]);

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
            </div>
        );
    }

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
            </div>
        );
    }

    const stats = dashboardData?.stats || {};
    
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
    const totalWO = workOrderData.reduce((acc, curr) => acc + curr.value, 0);

    const recentInvoices = dashboardData?.recentInvoices || [];
    const appointments = dashboardData?.appointments || [];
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
                            </button>
                        ))}
                    </div>

                    {filterRange === 'custom' && (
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
                            />
                        </div>
                    )}

                    <button
                        className="btn text-white fw-semibold px-3 py-2 shadow-sm"
                        style={{ backgroundColor: '#34497e', borderRadius: '10px', border: 'none' }}
                        onClick={() => navigate('/admin/reports')}
                    >
                        <i className="bi bi-bar-chart-line me-2"></i>Reports
                    </button>
                </div>
            </div>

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
                    </div>
                </div>
            </div>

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
                    </div>
                </div>
            </div>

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
                    </div>
                </div>
            )}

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
        </div>
    );
};

export default AdminDashboard;