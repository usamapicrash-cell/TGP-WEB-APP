import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import ScheduleJobModal from './modal/ScheduleJobModal';
import api from '../../api/axios';

const calendarStyles = `
  .fc .fc-toolbar { display: none; } 
  .fc .fc-view-harness { background: #fff; border-radius: 0 0 12px 12px; min-height: 550px; overflow-x: auto; }
  .fc-theme-standard td, .fc-theme-standard th { border: 1px solid #f8f9fa !important; }
  .fc .fc-col-header-cell { padding: 8px 0; background: #fff; font-weight: 700; color: #2b3a67; font-size: 12px; }
  
  .fc .fc-timegrid-slot { height: 40px !important; border-bottom: 1px solid #f8f9fa !important; }
  .fc .fc-timegrid-slot-label { vertical-align: middle; color: #adb5bd; font-size: 10px; border: none !important; }
  
  .fc-v-event { border: none !important; box-shadow: 0 2px 4px rgba(0,0,0,0.05) !important; background: transparent !important; cursor: pointer !important; }
  
  @keyframes spin { 100% { transform:rotate(360deg); } }
  .spin-icon { animation: spin 1s linear infinite; }
  
  .refresh-btn { transition: all 0.2s ease; border: 1px solid #eee !important; width: 32px; height: 32px; }
  .refresh-btn:hover { background-color: #f8f9fa !important; transform: rotate(15deg); }

  .fc-scroller::-webkit-scrollbar { width: 4px; height: 4px; }
  .fc-scroller::-webkit-scrollbar-thumb { background: #e9ecef; border-radius: 10px; }

  @media (max-width: 576px) {
    .fc .fc-col-header-cell { font-size: 11px; }
    .fc .fc-timegrid-slot-label { font-size: 9px; }
    .fc-scroller { overflow-x: auto !important; }
  }
`;

const AdminCalendar = () => {
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const calendarRef = useRef(null);
    const [viewType, setViewType] = useState('timeGridWeek');
    const [currentDateTitle, setCurrentDateTitle] = useState('');
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAllVisits = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/appointments'); 
            const mappedEvents = response.data.map(visit => {
                
                // Extract lead and job objects from API response
                const lead = visit.lead || {};
                const gjob = lead.gjob || visit.gjob || {};
                
                // Strictly check if the status is 'job'
                const isActualJob = gjob.status === 'job';
                
                const jobId = isActualJob ? gjob.id : null;
                const leadId = visit.lead_id || lead.id;

                // ----------------------------------------------------
                // 👈 Dynamic Extraction: Saare Glaziers Collect Karein
                // ----------------------------------------------------
                const glazierNamesList = [];

                // 1. Visit Level Direct Glazier
                if (visit.glazier?.name) {
                    glazierNamesList.push(visit.glazier.name);
                } else if (visit.glazier_name) {
                    glazierNamesList.push(visit.glazier_name);
                }

                // 2. Job Many-To-Many Glaziers Array (gjob.glaziers)
                if (Array.isArray(gjob.glaziers) && gjob.glaziers.length > 0) {
                    gjob.glaziers.forEach(g => {
                        if (g?.name) glazierNamesList.push(g.name);
                    });
                }

                // 3. Lead Many-To-Many Glaziers Array (lead.glaziers)
                if (Array.isArray(lead.glaziers) && lead.glaziers.length > 0) {
                    lead.glaziers.forEach(g => {
                        if (g?.name) glazierNamesList.push(g.name);
                    });
                }

                // 4. Single Job Glazier Object
                if (gjob.glazier?.name) {
                    glazierNamesList.push(gjob.glazier.name);
                }

                // 5. Single Lead Glazier Object
                if (lead.glazier?.name) {
                    glazierNamesList.push(lead.glazier.name);
                }

                // 6. Fallback tech_name
                if (visit.tech_name) {
                    glazierNamesList.push(visit.tech_name);
                }

                // Remove duplicate names
                const uniqueGlaziers = [...new Set(glazierNamesList.filter(Boolean))];
                
                // Formatted Comma Separated String
                const glazierDisplay = uniqueGlaziers.length > 0 ? uniqueGlaziers.join(', ') : 'Unassigned';

                return {
                    id: visit.id,
                    title: visit.title || 'No Name',
                    start: `${visit.date}T${visit.time}`,
                    end: visit.end_time ? `${visit.date}T${visit.end_time}` : `${visit.date}T${visit.time}`,
                    backgroundColor: visit.status === 'completed' ? '#e8f5e9' : '#ffffff',
                    borderColor: visit.status === 'completed' ? '#4caf50' : '#2b3a67',
                    extendedProps: {
                        clientName: lead.client_name || 'No Name',
                        displayId: isActualJob ? (gjob.job_number || `JB-${gjob.id}`) : (lead.lead_number || 'N/A'),
                        glazier: glazierDisplay,
                        location: lead.job_address || lead.address || 'No Address',
                        status: visit.status,
                        jobId: jobId,
                        leadId: leadId
                    }
                };
            });
            setEvents(mappedEvents);
        } catch (error) {
            console.error("Error fetching calendar:", error);
        } finally {
            setTimeout(() => setLoading(false), 500);
        }
    }, []);

    // Dynamic Click Event Handler
    const handleEventClick = (clickInfo) => {
        const { jobId, leadId } = clickInfo.event.extendedProps;

        if (jobId) {
            navigate(`/admin/work-orders/${jobId}`);
        } else if (leadId) {
            navigate(`/admin/leads/${leadId}`);
        } else {
            console.warn("No Job ID or Lead ID associated with this event.");
        }
    };

    const updateTitle = () => {
        if (calendarRef.current) setCurrentDateTitle(calendarRef.current.getApi().view.title);
    };

    useEffect(() => {
        fetchAllVisits();
        updateTitle();
    }, [fetchAllVisits]);

    const handleNav = (action) => {
        const calendarApi = calendarRef.current.getApi();
        if (action === 'prev') calendarApi.prev();
        else if (action === 'next') calendarApi.next();
        else calendarApi.today();
        updateTitle();
    };

    const handleViewChange = (view) => {
        const calendarApi = calendarRef.current.getApi();
        calendarApi.changeView(view);
        setViewType(view);
        updateTitle();
    };

    return (
        <div className="p-2 p-md-3 bg-light min-vh-100">
            <style>{calendarStyles}</style>
            
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h4 className="fw-bold mb-0 text-dark fs-5 fs-md-4">Calendar</h4>
                    <p className="text-muted mb-0" style={{ fontSize: '11px' }}>TGP Scheduling Portal</p>
                </div>
                <button 
                    className="btn btn-primary btn-sm d-flex align-items-center gap-2 px-3 py-2" 
                    style={{ backgroundColor: '#2b3a67', border: 'none', borderRadius: '8px' }}
                    onClick={() => setShowModal(true)}
                >
                    <i className="bi bi-plus-lg"></i> <span className="d-none d-sm-inline">Schedule</span>
                </button>
            </div>

            <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '12px' }}>
                {/* Custom Toolbar */}
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center p-2 gap-2 border-bottom bg-white">
                    <div className="d-flex align-items-center justify-content-between w-100 w-sm-auto gap-1">
                        <div className="d-flex align-items-center gap-1">
                            <button className="btn btn-xs btn-outline-light text-dark border-0 p-1" onClick={() => handleNav('prev')}>
                                <i className="bi bi-chevron-left"></i>
                            </button>
                            <button className="btn btn-xs btn-outline-light text-dark border-0 p-1" onClick={() => handleNav('next')}>
                                <i className="bi bi-chevron-right"></i>
                            </button>
                            <button className="btn btn-sm fw-bold px-2 border-0 text-primary" onClick={() => handleNav('today')} style={{ fontSize: '12px' }}>
                                Today
                            </button>
                        </div>
                        
                        <span className="fw-bold text-dark d-sm-none text-end text-truncate" style={{ fontSize: '13px', maxWidth: '150px' }}>
                            {currentDateTitle}
                        </span>
                    </div>

                    <span className="fw-bold text-dark text-center d-none d-sm-block text-truncate" style={{ fontSize: '14px', flex: 1 }}>
                        {currentDateTitle}
                    </span>

                    <div className="d-flex align-items-center justify-content-between w-100 w-sm-auto gap-2">
                        <div className="btn-group bg-light p-1 rounded-2 flex-grow-1 flex-sm-grow-0">
                            {[
                                { label: 'Week', view: 'timeGridWeek' },
                                { label: 'Day', view: 'timeGridDay' },
                                { label: 'List', view: 'listWeek' }
                            ].map(({ label, view }) => (
                                <button 
                                    key={label}
                                    className={`btn btn-sm border-0 px-2 py-1 flex-fill ${viewType === view ? 'bg-white shadow-sm fw-bold text-dark' : 'text-muted'}`}
                                    style={{ fontSize: '11px' }}
                                    onClick={() => handleViewChange(view)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <button onClick={fetchAllVisits} disabled={loading} className="btn btn-sm bg-white refresh-btn rounded-circle d-flex align-items-center justify-content-center flex-shrink-0">
                            <i className={`bi bi-arrow-clockwise ${loading ? 'spin-icon text-primary' : 'text-muted'}`}></i>
                        </button>
                    </div>
                </div>

                <FullCalendar
                    ref={calendarRef}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                    initialView="timeGridWeek"
                    allDaySlot={false}
                    slotMinTime="08:00:00"
                    slotMaxTime="20:00:00"
                    slotDuration="00:30:00"
                    headerToolbar={false}
                    events={events}
                    eventClick={handleEventClick}
                    eventContent={(info) => (
                        <div className="h-100 p-1 border-start border-3 rounded shadow-sm bg-white overflow-hidden" 
                             style={{ borderColor: info.event.borderColor }}>
                            
                            <div className="d-flex justify-content-between align-items-start border-bottom pb-1 mb-1">
                                <span className="text-primary fw-bold" style={{ fontSize: '9px' }}>#{info.event.extendedProps.displayId}</span>
                                {info.event.extendedProps.status === 'completed' && <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '9px' }}></i>}
                            </div>

                            <div className="fw-bold text-dark text-truncate lh-1" style={{ fontSize: '11px' }}>
                                {info.event.title}
                            </div>

                            <div className="text-dark text-truncate lh-1 mt-1" style={{ fontSize: '10px' }}>
                                {info.event.extendedProps.clientName}
                            </div>

                            <div className="mt-1 d-none d-sm-block">
                                <div className="text-muted text-truncate lh-sm" style={{ fontSize: '9px' }}>
                                    <i className="bi bi-person me-1"></i>{info.event.extendedProps.glazier}
                                </div>
                                <div className="text-muted text-truncate lh-sm" style={{ fontSize: '9px' }}>
                                    <i className="bi bi-geo-alt me-1"></i>{info.event.extendedProps.location}
                                </div>
                            </div>
                        </div>
                    )}
                />
            </div>

            <ScheduleJobModal show={showModal} onClose={() => setShowModal(false)} onSuccess={fetchAllVisits} />
        </div>
    );
};

export default AdminCalendar;