import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import WorkOrderDetailView from './workorder/WorkOrderDetailView';

const WorkOrder = () => {
    const { id: jobIdFromUrl } = useParams();
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [executives, setExecutives] = useState([]);
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // --- Filter States ---
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [glazierFilter, setGlazierFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    // --- Fetch Glaziers for Filter Dropdown ---
    const fetchGlaziers = useCallback(async () => {
        try {
            const res = await api.get('/users?role=glazier');
            setExecutives(res.data);
        } catch (err) {
            console.error("Error fetching glaziers:", err);
        }
    }, []);

    // --- Fetch Jobs List ---
    const fetchJobs = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/jobs'); 
            // console.log(response.data);
            setJobs(response.data);
        } catch (err) {
            console.error("Error fetching jobs:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    // --- Fetch Single Job Detail on Refresh ---
    const fetchJobDetail = useCallback(async (id) => {
        try {
            setDetailLoading(true);
            const response = await api.get(`/jobs/${id}`);
            setSelectedOrder(response.data.job || response.data);
        } catch (err) {
            console.error("Error fetching job detail:", err);
            navigate('/admin/work-orders', { replace: true });
        } finally {
            setDetailLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchGlaziers();
    }, [fetchGlaziers]);

    useEffect(() => {
        if (jobIdFromUrl) {
            fetchJobDetail(jobIdFromUrl);
        } else {
            setSelectedOrder(null);
            fetchJobs();
        }
    }, [jobIdFromUrl, fetchJobs, fetchJobDetail]);

    const handleSelectOrder = (job) => {
        setSelectedOrder(job);
        navigate(`/admin/work-orders/${job.id}`);
    };

    const handleBackToList = () => {
        setSelectedOrder(null);
        navigate('/admin/work-orders');
    };

    const getStepStatus = (checklist, categoryName) => {
        if (!checklist || !Array.isArray(checklist)) return 'pending';
        const categoryItems = checklist.filter(item => item.category === categoryName);
        if (categoryItems.length === 0) return 'pending';

        const allDone = categoryItems.every(item => item.completed);
        const someDone = categoryItems.some(item => item.completed);

        if (allDone) return 'completed';
        if (someDone) return 'active';
        return 'pending';
    };

    // Helper to safely extract all assigned glaziers from different relations
    const getJobGlaziers = useCallback((job) => {
        let list = [];
        if (job?.glaziers && Array.isArray(job.glaziers)) list = job.glaziers;
        else if (job?.gjob?.glaziers && Array.isArray(job.gjob.glaziers)) list = job.gjob.glaziers;
        else if (job?.gjob?.glazier) list = [job.gjob.glazier];
        else if (job?.glazier) list = [job.glazier];
        
        // Remove duplicates based on id
        return Array.from(new Set(list.map(g => g.id || g)))
            .map(id => list.find(g => (g.id || g) === id));
    }, []);

    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            const matchesStatus = statusFilter === 'ALL' || (job.work_status && job.work_status.toUpperCase() === statusFilter);
            
            const matchesSearch = 
                (job.job_number && job.job_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (job.title && job.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (job.lead?.client_name && job.lead.client_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (job.lead?.lead_number && job.lead.lead_number.toLowerCase().includes(searchQuery.toLowerCase()));

            const jobGlaziers = getJobGlaziers(job);
            const matchesGlazier = glazierFilter === 'ALL' || jobGlaziers.some(g => String(g.id || g) === String(glazierFilter));

            return matchesStatus && matchesSearch && matchesGlazier;
        });
    }, [jobs, statusFilter, searchQuery, glazierFilter, getJobGlaziers]);

    const CardSkeleton = () => (
        <div className="card border-0 shadow-sm p-4 mb-3" style={{ borderRadius: '12px' }}>
            <div className="d-flex justify-content-between mb-2">
                <div className="w-50">
                    <div className="skeleton-box mb-1" style={{ width: '70%', height: '16px' }}></div>
                    <div className="skeleton-box" style={{ width: '40%', height: '10px' }}></div>
                </div>
                <div className="skeleton-box" style={{ width: '70px', height: '20px', borderRadius: '15px' }}></div>
            </div>
            <div className="mb-3">
                <div className="skeleton-box mb-1" style={{ width: '100%', height: '6px' }}></div>
            </div>
        </div>
    );

    if (detailLoading) {
        return <div className="p-5 text-center"><div className="spinner-border text-primary" role="status"></div></div>;
    }

    if (selectedOrder) {
        return <WorkOrderDetailView order={selectedOrder} onBack={handleBackToList} />;
    }

    return (
        <div className="p-3 p-md-4" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <style>
                {`
                    .glazier-chip {
                        background-color: #eff6ff;
                        color: #1e40af;
                        border: 1px solid #bfdbfe;
                        border-radius: 20px;
                        padding: 3px 10px;
                        font-size: 11px;
                        font-weight: 600;
                        display: inline-flex;
                        align-items: center;
                        gap: 5px;
                    }
                    .stepper-wrapper {
                        position: relative;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        max-width: 550px;
                        margin: 0 auto;
                        padding: 4px 0;
                    }
                    .stepper-wrapper::before {
                        content: '';
                        position: absolute;
                        top: 16px;
                        left: 10px;
                        right: 10px;
                        height: 2px;
                        background-color: #e2e8f0;
                        z-index: 1;
                    }
                    .step-item {
                        position: relative;
                        z-index: 2;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        background: transparent;
                    }
                    .step-icon {
                        width: 32px;
                        height: 32px;
                        border-radius: 50%;
                        background-color: #ffffff;
                        border: 2px solid #cbd5e1;
                        color: #64748b;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 13px;
                        transition: all 0.2s ease;
                    }
                    @media (max-width: 576px) {
                        .stepper-wrapper::before { top: 14px; }
                        .step-icon { width: 28px; height: 28px; font-size: 11px; }
                        .step-label { font-size: 9px !important; margin-top: 3px !important; }
                    }
                    .step-item.active .step-icon {
                        border-color: #34497e;
                        color: #34497e;
                        background-color: #f1f5f9;
                    }
                    .step-item.completed .step-icon {
                        background-color: #34497e;
                        border-color: #34497e;
                        color: #ffffff;
                    }
                    .step-label {
                        font-size: 10px;
                        font-weight: 600;
                        color: #64748b;
                        margin-top: 4px;
                        text-transform: uppercase;
                        letter-spacing: 0.2px;
                        text-align: center;
                    }
                    .step-item.completed .step-label,
                    .step-item.active .step-label {
                        color: #1e293b;
                        font-weight: 700;
                    }
                    .btn-view-details {
                        background-color: #34497e !important;
                        border: none !important;
                        border-radius: 8px !important;
                        height: 36px !important;
                        font-size: 12px !important;
                        font-weight: 600 !important;
                    }
                    .btn-view-details:hover {
                        background-color: #283863 !important;
                    }
                    .skeleton-box {
                        background-color: #e2e8f0;
                        border-radius: 4px;
                        animation: pulse 1.5s infinite ease-in-out;
                    }
                    @keyframes pulse {
                        0% { opacity: 0.6; }
                        50% { opacity: 1; }
                        100% { opacity: 0.6; }
                    }
                `}
            </style>

            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-1 text-dark">Work Orders</h4>
                    <p className="text-muted small mb-0">Monitor all active jobs and their progress</p>
                </div>
                <button className="btn btn-white border shadow-sm px-3 py-2 rounded-3 d-flex align-items-center gap-2" onClick={fetchJobs} disabled={loading}>
                    <i className={`bi bi-arrow-clockwise ${loading ? 'spin' : ''}`}></i>
                    <span className="small fw-semibold">Refresh</span>
                </button>
            </div>

            {/* Redesigned Modern Top Filter & Search Bar */}
            <div className="card border-0 shadow-sm p-3 mb-4 rounded-3 bg-white">
                <div className="row g-3 align-items-center justify-content-between">
                    
                    {/* Status Filter Pills */}
                    <div className="col-12 col-lg-auto">
                        <div className="d-flex align-items-center gap-1 overflow-x-auto pb-1 pb-lg-0">
                            {['ALL', 'PENDING', 'IN-PROGRESS', 'COMPLETED'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`btn btn-sm px-3 py-2 rounded-pill fw-semibold ${statusFilter === status ? 'btn-dark shadow-xs' : 'btn-light text-muted border-0'}`}
                                    style={{ fontSize: '12px', whiteSpace: 'nowrap', transition: 'all 0.2s' }}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Glaziers Filter & Search Input */}
                    <div className="col-12 col-lg-auto">
                        <div className="d-flex align-items-center gap-2 flex-wrap flex-sm-nowrap">
                            <select
                                className="form-select form-select-sm bg-light border-0 shadow-none py-2 px-3 fw-medium text-secondary"
                                style={{ fontSize: '12px', minWidth: '160px', borderRadius: '8px' }}
                                value={glazierFilter}
                                onChange={(e) => setGlazierFilter(e.target.value)}
                            >
                                <option value="ALL">All Glaziers</option>
                                {executives.map(exec => (
                                    <option key={exec.id} value={exec.id}>
                                        {exec.name}
                                    </option>
                                ))}
                            </select>

                            <div className="input-group input-group-sm flex-grow-1" style={{ minWidth: '220px' }}>
                                
                                <input
                                    type="text"
                                    className="form-control bg-light border-0 shadow-none ps-0 py-2"
                                    placeholder="Search job or client..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ fontSize: '12px' }}
                                />
                                {searchQuery && (
                                    <button className="btn bg-light border-0 text-muted pe-3 rounded-end-pill" type="button" onClick={() => setSearchQuery('')}>
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* List Section */}
            <div className="d-flex flex-column gap-3">
                {loading ? (
                    <>
                        <CardSkeleton />
                        <CardSkeleton />
                        <CardSkeleton />
                    </>
                ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-5 bg-white rounded-3 shadow-sm border">
                        <i className="bi bi-clipboard-x fs-1 text-muted mb-2 d-block"></i>
                        <h6 className="fw-bold text-dark">No matching work orders found</h6>
                        <p className="text-muted small mb-0">Try adjusting your filters or search criteria.</p>
                    </div>
                ) : (
                    filteredJobs.map((job) => {
                        const steps = [
                            { label: 'Pre-Approval', cat: 'Pre-Approval', icon: 'bi-file-earmark-check' },
                            { label: 'Pre-Install', cat: 'Pre-Install', icon: 'bi-box-seam' },
                            { label: 'Install', cat: 'Install In Progress', icon: 'bi-tools' },
                            { label: 'Done', cat: 'Install Completed', icon: 'bi-house-check' }
                        ];

                        const assignedGlaziers = getJobGlaziers(job);

                        return (
                            <div key={job.id} className="card border-0 shadow-sm p-4 mb-2 rounded-3 bg-white transition-all hover-shadow" style={{ borderRadius: '12px' }}>
                                
                                {/* Top Header Info */}
                                <div className="d-flex flex-row justify-content-between align-items-start gap-2 mb-3">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <span className="badge bg-light text-secondary border px-2 py-0.5 fw-bold" style={{ fontSize: '11px' }}>
                                                {job.lead?.lead_number || 'LD-N/A'}
                                            </span>
                                            <span className="text-muted">•</span>
                                            <span className="fw-bold text-dark" style={{ fontSize: '13px' }}>{job.job_number}</span>
                                        </div>
                                        <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '1.05rem' }}>
                                            {job.title || (job.lead?.client_name ? `Job for ${job.lead.client_name}` : 'Job Request')}
                                        </h5>
                                        <div className="d-flex flex-wrap align-items-center gap-3 text-muted mt-1 small" style={{ fontSize: '12px' }}>
                                            <span><i className="bi bi-person me-1 text-primary"></i>{job.lead?.client_name || 'N/A'}</span>
                                            {job.lead?.job_address && (
                                                <span><i className="bi bi-geo-alt me-1 text-danger"></i>{job.lead.job_address}</span>
                                            )}
                                        </div>

                                        {/* Assigned Glaziers Badges */}
                                        <div className="d-flex align-items-center flex-wrap gap-1.5 mt-2">
                                            {assignedGlaziers.length === 0 ? (
                                                <span className="text-muted small italic" style={{ fontSize: '11px' }}>
                                                    <i className="bi bi-exclamation-circle me-1"></i>No glaziers assigned
                                                </span>
                                            ) : (
                                                assignedGlaziers.map((glazier, idx) => (
                                                    <span key={glazier.id || idx} className="glazier-chip me-1">
                                                        <i className="bi bi-person-fill text-primary"></i>
                                                        {glazier.name || glazier}
                                                    </span>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    {/* Status Badge */}
                                    <div className="d-flex flex-column align-items-end gap-2 text-nowrap">
                                        <span className={`badge px-3 py-1.5 rounded-pill fw-bold text-uppercase ${job.work_status?.toUpperCase() === 'COMPLETED' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`} style={{ fontSize: '10px' }}>
                                            {job.work_status || 'PENDING'}
                                        </span>
                                    </div>
                                </div>

                                {/* Controlled Stepper */}
                                <div className="my-3 py-1 w-100">
                                    <div className="stepper-wrapper">
                                        {steps.map((step, index) => {
                                            const status = getStepStatus(job.checklist_data, step.cat);
                                            return (
                                                <div key={index} className={`step-item ${status}`}>
                                                    <div className="step-icon shadow-xs">
                                                        {status === 'completed' ? (
                                                            <i className="bi bi-check-lg"></i>
                                                        ) : (
                                                            <i className={`bi ${step.icon}`}></i>
                                                        )}
                                                    </div>
                                                    <div className="step-label">{step.label}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Divider */}
                                <hr className="my-3 border-light" />

                                {/* Bottom Progress & Action Bar */}
                                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
                                    <div className="w-100 flex-grow-1 me-0 me-sm-3">
                                        <div className="d-flex justify-content-between align-items-center mb-1.5" style={{ fontSize: '12px' }}>
                                            <span className="text-muted fw-semibold">Overall Progress</span>
                                            <span className="fw-bold text-dark">{job.progress || 0}%</span>
                                        </div>
                                        <div className="progress" style={{ height: '7px', backgroundColor: '#f1f5f9', borderRadius: '10px' }}>
                                            <div 
                                                className="progress-bar" 
                                                style={{ 
                                                    width: `${job.progress || 0}%`, 
                                                    backgroundColor: '#34497e', 
                                                    borderRadius: '10px',
                                                    transition: 'width 0.3s ease'
                                                }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div className="w-100 w-sm-auto">
                                        <button 
                                            className="btn btn-primary btn-view-details px-4 text-nowrap d-inline-flex align-items-center justify-content-center shadow-sm w-100"
                                            onClick={() => handleSelectOrder(job)}
                                        >
                                            View Details <i className="bi bi-arrow-right ms-2"></i>
                                        </button>
                                    </div>
                                </div>

                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default WorkOrder;