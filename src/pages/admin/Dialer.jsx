import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCall } from '../../context/CallingContext';
import VoicemailPlayer from '../../components/VoicemailPlayer';
import api from '../../api/axios';

const CALL_LOG_ENDPOINT = '/communications/call-logs';
const BRAND_BLUE = 'var(--primary-blue, #0077c5)';
const DARK_TEXT = '#393a3d';

/* ============================================================
   VALIDATION
   ============================================================ */
const onlyDigits = (raw) => raw.replace(/\D/g, '');

const buildFullNumber = (localDigits, countryCodeOn) =>
    countryCodeOn ? `+1${localDigits}` : localDigits;

const validatePhone = (localDigits, countryCodeOn) => {
    if (!localDigits) return { valid: false, message: '' };

    if (countryCodeOn) {
        if (localDigits.length < 10) {
            const remaining = 10 - localDigits.length;
            return { valid: false, message: `${remaining} more digit${remaining > 1 ? 's' : ''} needed` };
        }
        if (localDigits.length > 10) {
            return { valid: false, message: 'US numbers must be exactly 10 digits' };
        }
        return { valid: true, message: '' };
    }

    if (localDigits.length < 7) {
        return { valid: false, message: 'Number is too short (min 7 digits)' };
    }
    if (localDigits.length > 15) {
        return { valid: false, message: 'Number is too long (max 15 digits)' };
    }
    return { valid: true, message: '' };
};

const formatForDisplay = (localDigits, countryCodeOn) => {
    if (!localDigits) return '';
    let grouped = localDigits;

    if (countryCodeOn) {
        const a = localDigits.slice(0, 3);
        const b = localDigits.slice(3, 6);
        const c = localDigits.slice(6, 10);
        grouped = a;
        if (localDigits.length > 3) grouped = `(${a}) ${b}`;
        if (localDigits.length > 6) grouped = `(${a}) ${b}-${c}`;
        return grouped;
    }

    if (localDigits.length > 6) {
        grouped = `${localDigits.slice(0, 3)}-${localDigits.slice(3, 6)}-${localDigits.slice(6)}`;
    } else if (localDigits.length > 3) {
        grouped = `${localDigits.slice(0, 3)}-${localDigits.slice(3)}`;
    }
    return grouped;
};

/* ============================================================
   KEYPAD CONFIG
   ============================================================ */
const KEYPAD_KEYS = [
    { digit: '1', sub: '' },
    { digit: '2', sub: 'ABC' },
    { digit: '3', sub: 'DEF' },
    { digit: '4', sub: 'GHI' },
    { digit: '5', sub: 'JKL' },
    { digit: '6', sub: 'MNO' },
    { digit: '7', sub: 'PQRS' },
    { digit: '8', sub: 'TUV' },
    { digit: '9', sub: 'WXYZ' },
    { digit: '*', sub: '' },
    { digit: '0', sub: '+' },
    { digit: '#', sub: '' },
];

/* ============================================================
   CALL LOG HELPERS
   ============================================================ */
const statusMeta = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'voicemail') {
        return { icon: 'bi-voicemail', color: '#7c3aed', label: 'Voicemail' };
    }
    if (s === 'missed') {
        return { icon: 'bi-telephone-x-fill', color: '#d52b1e', label: 'Missed' };
    }
    if (['answered', 'completed', 'connected'].includes(s)) {
        return { icon: 'bi-telephone-fill', color: '#2ca01c', label: 'Answered' };
    }
    if (['no-answer', 'no_answer', 'unanswered', 'timeout', 'expired'].includes(s)) {
        return { icon: 'bi-telephone-x-fill', color: '#ed6a10', label: 'No Answer' };
    }
    if (['busy', 'remote_busy'].includes(s)) {
        return { icon: 'bi-slash-circle-fill', color: '#ed6a10', label: 'Busy' };
    }
    if (['rejected', 'declined'].includes(s)) {
        return { icon: 'bi-x-circle-fill', color: '#d52b1e', label: 'Declined' };
    }
    if (['cancelled', 'canceled'].includes(s)) {
        return { icon: 'bi-x-circle-fill', color: '#94a3b8', label: 'Cancelled' };
    }
    if (['failed'].includes(s)) {
        return { icon: 'bi-x-circle-fill', color: '#d52b1e', label: 'Failed' };
    }
    return { icon: 'bi-telephone-fill', color: '#94a3b8', label: status || 'Unknown' };
};

const formatDuration = (seconds) => {
    const total = Number(seconds) || 0;
    if (!total) return '--';
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
};

const formatWhen = (iso) => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (isToday) return `Today, ${time}`;
    return `${date.toLocaleDateString([], { day: '2-digit', month: 'short' })}, ${time}`;
};

/* ---------------- Skeleton row for loading state ---------------- */
const LogRowSkeleton = () => (
    <div className="d-flex align-items-center gap-3 px-2 px-md-3 py-2 mb-1">
        <div className="skeleton-box flex-shrink-0" style={{ width: '34px', height: '34px', borderRadius: '50%' }} />
        <div className="flex-grow-1">
            <div className="skeleton-box mb-2" style={{ width: '55%', height: '11px' }} />
            <div className="skeleton-box" style={{ width: '35%', height: '9px' }} />
        </div>
        <div className="text-end">
            <div className="skeleton-box mb-2" style={{ width: '48px', height: '9px', marginLeft: 'auto' }} />
            <div className="skeleton-box" style={{ width: '30px', height: '9px', marginLeft: 'auto' }} />
        </div>
    </div>
);

/* ============================================================
   CALL LOG PANEL  (tabs: All / Missed / Voicemail)
   ============================================================ */
const TABS = [
    { key: 'all', label: 'All' },
    { key: 'missed', label: 'Missed' },
    { key: 'voicemail', label: 'Voicemail' },
];

const EMPTY_TEXT = {
    all: ['No call history yet', 'Your incoming, outgoing, and voicemail logs will appear here'],
    missed: ['No missed calls', 'Missed incoming calls will appear here'],
    voicemail: ['No voicemails', 'Messages left by callers will appear here'],
};

const CallLogPanel = ({ refreshToken, onRedial }) => {
    const [tab, setTab] = useState('all');
    const [logs, setLogs] = useState([]);
    const [missedUnseen, setMissedUnseen] = useState(0);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // silent = true: spinner/skeleton dikhaye bina background refresh (polling)
    const fetchLogs = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        setFetchError(false);
        try {
            const res = await api.get(CALL_LOG_ENDPOINT, { params: { limit: 30, type: tab } });
            const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            if (!isMountedRef.current) return;
            setLogs(data);
            if (typeof res.data?.missed_unseen === 'number') setMissedUnseen(res.data.missed_unseen);
        } catch (err) {
            console.error('Call log fetch error:', err);
            if (!isMountedRef.current) return;
            if (!silent) setLogs([]);
            setFetchError(true);
        } finally {
            if (isMountedRef.current && !silent) setLoading(false);
        }
    }, [tab]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs, refreshToken]);

    // Voicemail recording call khatam hone ke baad aati hai — halka background refresh
    useEffect(() => {
        const id = setInterval(() => fetchLogs(true), 30000);
        return () => clearInterval(id);
    }, [fetchLogs]);

    const [emptyTitle, emptySub] = EMPTY_TEXT[tab];

    return (
        <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '14px', overflow: 'hidden' }}>
            <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-white gap-2 flex-wrap">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history" style={{ color: BRAND_BLUE, fontSize: '1rem' }}></i>
                    <span className="fw-bold small" style={{ color: DARK_TEXT }}>Call Log</span>
                </div>

                {/* Tabs */}
                <div className="d-flex align-items-center gap-1">
                    {TABS.map((t) => {
                        const active = tab === t.key;
                        return (
                            <button
                                key={t.key}
                                type="button"
                                className="btn btn-sm rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1"
                                style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    border: 'none',
                                    backgroundColor: active ? BRAND_BLUE : '#f1f3f5',
                                    color: active ? '#fff' : '#6c757d',
                                }}
                                onClick={() => setTab(t.key)}
                            >
                                {t.label}
                                {t.key === 'missed' && missedUnseen > 0 && (
                                    <span
                                        className="badge rounded-pill"
                                        style={{
                                            backgroundColor: active ? '#fff' : '#d52b1e',
                                            color: active ? '#d52b1e' : '#fff',
                                            fontSize: '0.6rem',
                                        }}
                                    >
                                        {missedUnseen}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <button
                    className="btn btn-sm text-muted border-0 p-1"
                    onClick={() => fetchLogs()}
                    title="Refresh"
                    disabled={loading}
                >
                    <i className={`bi bi-arrow-clockwise ${loading ? 'spin' : ''}`}></i>
                </button>
            </div>

            <div className="px-2 py-2" style={{ overflowY: 'auto', maxHeight: '460px', minHeight: '300px' }}>
                {loading && (
                    <>
                        {[...Array(6)].map((_, i) => <LogRowSkeleton key={i} />)}
                    </>
                )}

                {/* Empty / Error State */}
                {!loading && logs.length === 0 && (
                    <div
                        className="d-flex flex-column align-items-center justify-content-center text-center px-3"
                        style={{ minHeight: '280px', color: '#adb5bd' }}
                    >
                        <i
                            className={`bi ${fetchError ? 'bi-exclamation-circle' : 'bi-telephone'} mb-2`}
                            style={{ fontSize: '2rem', opacity: 0.5 }}
                        ></i>
                        <div className="fw-semibold" style={{ fontSize: '0.88rem', color: '#868e96' }}>
                            {fetchError ? 'Unable to load call history' : emptyTitle}
                        </div>
                        <small style={{ fontSize: '0.74rem', color: '#adb5bd' }}>
                            {fetchError ? 'Click the refresh button to try again' : emptySub}
                        </small>
                    </div>
                )}

                {/* Real Call Logs */}
                {!loading && logs.map((log, idx) => {
                    const meta = statusMeta(log.status);
                    const isOutbound = (log.direction || 'outbound').toLowerCase() === 'outbound';
                    const number = log.phone_number || log.number || 'Unknown';
                    const name = log.client_name || log.name;
                    const hasVoicemail = Boolean(log.has_voicemail || log.voicemail_url);
                    const isUnseen = log.is_seen === false && !isOutbound;

                    return (
                        <div
                            key={log.id || idx}
                            className="px-2 px-md-3 py-2 mb-1 call-log-row"
                            style={{
                                borderRadius: '10px',
                                cursor: 'pointer',
                                backgroundColor: isUnseen ? '#fff8f6' : 'transparent',
                            }}
                            onClick={() => onRedial?.(number, name)}
                            title="Click to redial"
                        >
                            <div className="d-flex align-items-center gap-2">
                                <div
                                    className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 position-relative"
                                    style={{ width: '34px', height: '34px', backgroundColor: `${meta.color}15` }}
                                >
                                    <i className={`bi ${meta.icon}`} style={{ color: meta.color, fontSize: '0.85rem' }}></i>
                                    {isUnseen && (
                                        <span
                                            className="position-absolute rounded-circle"
                                            style={{
                                                width: '8px',
                                                height: '8px',
                                                backgroundColor: '#d52b1e',
                                                top: '0px',
                                                right: '0px',
                                                border: '1.5px solid #fff',
                                            }}
                                        />
                                    )}
                                </div>

                                <div className="flex-grow-1 overflow-hidden">
                                    <div className="d-flex align-items-center gap-1">
                                        <i
                                            className={`bi ${isOutbound ? 'bi-arrow-up-right' : 'bi-arrow-down-left'}`}
                                            style={{ color: '#94a3b8', fontSize: '0.65rem' }}
                                        ></i>
                                        <span className="small fw-semibold text-truncate" style={{ color: DARK_TEXT, fontSize: '0.82rem' }}>
                                            {name || number}
                                        </span>
                                        {hasVoicemail && (
                                            <span
                                                className="badge rounded-pill ms-1"
                                                style={{
                                                    backgroundColor: '#f3e8ff',
                                                    color: '#7c3aed',
                                                    fontSize: '0.6rem',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Voicemail
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-muted text-truncate font-monospace" style={{ fontSize: '0.68rem' }}>
                                        {name ? `${number} · ${meta.label}` : meta.label}
                                    </div>
                                </div>

                                <div className="text-end flex-shrink-0">
                                    <div className="text-muted" style={{ fontSize: '0.66rem' }}>
                                        {formatWhen(log.created_at)}
                                    </div>
                                    <div className="text-muted font-monospace" style={{ fontSize: '0.66rem' }}>
                                        {formatDuration(log.duration)}
                                    </div>
                                </div>
                            </div>

                            {/* Voicemail audio (sirf jis call ka voicemail ho) */}
                            {hasVoicemail && (
                                <div
                                    className="mt-2 pt-2 border-top"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <VoicemailPlayer logId={log.id} duration={log.voicemail_duration} />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <style>{`
                .spin { animation: spin-anim 0.8s linear infinite; }
                @keyframes spin-anim { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .call-log-row { transition: background-color 0.15s ease; }
                .call-log-row:hover { background-color: #f8f9fa !important; }
                .skeleton-box {
                    border-radius: 6px;
                    background: linear-gradient(90deg, #eef1f4 25%, #e3e7eb 50%, #eef1f4 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.4s infinite;
                }
                @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
            `}</style>
        </div>
    );
};

/* ============================================================
   DIALER PAGE
   ============================================================ */
const Dialer = () => {
    const { callState, makeCall, endCall } = useCall();
    const [localDigits, setLocalDigits] = useState('');
    const [countryCodeOn, setCountryCodeOn] = useState(true); // +1 default ON
    const [clientName, setClientName] = useState('');
    const [touched, setTouched] = useState(false);
    const [refreshToken, setRefreshToken] = useState(0);
    const prevStatusRef = useRef('idle');
    const inputRef = useRef(null);

    const maxLen = countryCodeOn ? 10 : 15;
    const { valid, message } = validatePhone(localDigits, countryCodeOn);
    const fullNumber = buildFullNumber(localDigits, countryCodeOn);

    // 'ended' (client ne cut kiya wala panel) busy nahi hai — naya call karna allowed hai
    const isBusy = callState.status !== 'idle' && callState.status !== 'ended';

    // Call khatam hote hi (idle ya ended) call log refresh
    useEffect(() => {
        const prev = prevStatusRef.current;
        prevStatusRef.current = callState.status;

        const wasLive = prev !== 'idle' && prev !== 'ended';
        const nowDone = callState.status === 'idle' || callState.status === 'ended';

        if (wasLive && nowDone) {
            const t1 = setTimeout(() => setRefreshToken((n) => n + 1), 1500);
            const t2 = setTimeout(() => setRefreshToken((n) => n + 1), 15000); // voicemail recording ke liye
            return () => {
                clearTimeout(t1);
                clearTimeout(t2);
            };
        }
    }, [callState.status]);

    const appendDigit = (digit) => {
        if (!/\d/.test(digit)) return;
        setTouched(true);
        setLocalDigits((prev) => (prev.length >= maxLen ? prev : prev + digit));
    };

    const handleKeyPress = (digit) => appendDigit(digit);

    const handleManualChange = (e) => {
        setTouched(true);
        const digits = onlyDigits(e.target.value).slice(0, maxLen);
        setLocalDigits(digits);
    };

    const handleBackspace = () => setLocalDigits((prev) => prev.slice(0, -1));

    const handleClear = () => {
        setLocalDigits('');
        setTouched(false);
    };

    const toggleCountryCode = () => {
        setCountryCodeOn((prev) => {
            const next = !prev;
            setLocalDigits((d) => (next ? d.slice(0, 10) : d));
            return next;
        });
        setTouched(true);
    };

    const handleRedial = (number, name) => {
        const digits = onlyDigits(number);
        if (digits.startsWith('1') && digits.length === 11) {
            setCountryCodeOn(true);
            setLocalDigits(digits.slice(1));
        } else {
            setCountryCodeOn(false);
            setLocalDigits(digits.slice(0, 15));
        }
        setClientName(name || '');
        setTouched(true);
        inputRef.current?.focus();
    };

    const handleCall = () => {
        setTouched(true);
        if (!valid || isBusy) return;
        makeCall(fullNumber, clientName || fullNumber);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleCall();
        if (e.key === 'Backspace' && document.activeElement !== inputRef.current) handleBackspace();
    };

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [localDigits, valid, isBusy, clientName, countryCodeOn]);

    return (
        <div className="container-fluid p-2 p-md-3" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <div className="mb-3 border-bottom pb-2">
                <h5 className="fw-bold mb-0" style={{ color: DARK_TEXT }}>Dialer</h5>
                <p className="text-muted small mb-0">Enter a number to dial — your call log updates automatically</p>
            </div>

            <div className="row g-3">
                {/* ---------------- Dialer Column ---------------- */}
                <div className="col-12 col-lg-4">
                    <div
                        className="card border-0 shadow-sm mx-auto"
                        style={{ borderRadius: '16px', maxWidth: '320px', width: '100%' }}
                    >
                        <div className="p-3">
                            {/* Country code toggle */}
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="text-muted fw-semibold text-uppercase" style={{ letterSpacing: '0.05em', fontSize: '0.68rem' }}>
                                    New Call
                                </span>
                                <button
                                    type="button"
                                    className="btn rounded-pill px-2 py-0 fw-bold"
                                    style={{
                                        fontSize: '0.68rem',
                                        lineHeight: '1.8',
                                        backgroundColor: countryCodeOn ? BRAND_BLUE : '#f1f3f5',
                                        color: countryCodeOn ? '#fff' : '#6c757d',
                                        border: 'none'
                                    }}
                                    onClick={toggleCountryCode}
                                    disabled={isBusy}
                                    title="Toggle US/CA +1 country code"
                                >
                                    +1 {countryCodeOn && <i className="bi bi-check-lg ms-1"></i>}
                                </button>
                            </div>

                            {/* Number Display / Input */}
                            <div className="d-flex align-items-center justify-content-center gap-2 mb-1">
                                {countryCodeOn && (
                                    <span
                                        className="fw-bold flex-shrink-0"
                                        style={{ fontSize: 'clamp(0.95rem, 4vw, 1.3rem)', color: '#adb5bd' }}
                                    >
                                        +1
                                    </span>
                                )}
                                <input
                                    ref={inputRef}
                                    type="tel"
                                    inputMode="numeric"
                                    className="form-control bg-transparent border-0 text-center px-1 flex-grow-1"
                                    style={{
                                        fontSize: 'clamp(1.05rem, 5vw, 1.5rem)',
                                        fontWeight: '700',
                                        letterSpacing: '0.02em',
                                        fontFamily: 'monospace',
                                        color: DARK_TEXT,
                                        boxShadow: 'none',
                                        minWidth: 0
                                    }}
                                    placeholder="Enter number"
                                    value={formatForDisplay(localDigits, countryCodeOn)}
                                    onChange={handleManualChange}
                                    disabled={isBusy}
                                />
                            </div>

                            <div className="text-center mb-1" style={{ minHeight: '15px' }}>
                                <span className="text-muted" style={{ fontSize: '0.65rem' }}>
                                    {localDigits.length}/{maxLen} digits
                                </span>
                            </div>

                            <div className="text-center mb-2" style={{ minHeight: '16px' }}>
                                {touched && localDigits && !valid && (
                                    <span className="text-danger" style={{ fontSize: '0.72rem' }}>
                                        <i className="bi bi-exclamation-circle me-1"></i>{message}
                                    </span>
                                )}
                                {touched && localDigits && valid && (
                                    <span style={{ color: '#2ca01c', fontSize: '0.72rem' }}>
                                        <i className="bi bi-check-circle me-1"></i>Valid number
                                    </span>
                                )}
                            </div>

                            <input
                                type="text"
                                className="form-control bg-light border-0 mb-3"
                                style={{ borderRadius: '9px', fontSize: '0.78rem', padding: '6px 10px' }}
                                placeholder="Client name (optional)"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                                disabled={isBusy}
                            />

                            {/* Keypad */}
                            <div className="row row-cols-3 g-2 mb-3">
                                {KEYPAD_KEYS.map(({ digit, sub }) => (
                                    <div className="col text-center" key={digit}>
                                        <button
                                            type="button"
                                            className="btn rounded-circle d-flex flex-column align-items-center justify-content-center mx-auto keypad-btn"
                                            style={{
                                                width: 'clamp(38px, 13vw, 52px)',
                                                height: 'clamp(38px, 13vw, 52px)',
                                                backgroundColor: '#f1f5f9',
                                                border: '1px solid #e9ecef',
                                                color: DARK_TEXT
                                            }}
                                            onClick={() => handleKeyPress(digit)}
                                            disabled={isBusy || (/\d/.test(digit) && localDigits.length >= maxLen)}
                                        >
                                            <span style={{ fontSize: 'clamp(0.82rem, 3.4vw, 1.05rem)', fontWeight: '600', lineHeight: 1 }}>{digit}</span>
                                            {sub && (
                                                <span style={{ fontSize: '0.42rem', letterSpacing: '0.05em', opacity: 0.55 }}>{sub}</span>
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Action Row */}
                            <div className="d-flex align-items-center justify-content-center gap-3">
                                <button
                                    className="btn text-muted border-0 p-1"
                                    style={{ width: '36px', visibility: localDigits ? 'visible' : 'hidden' }}
                                    onClick={handleClear}
                                    title="Clear"
                                    disabled={isBusy}
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>

                                {!isBusy ? (
                                    <button
                                        className="btn rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                                        style={{
                                            width: 'clamp(46px, 15vw, 56px)',
                                            height: 'clamp(46px, 15vw, 56px)',
                                            backgroundColor: valid ? '#2ca01c' : '#dee2e6',
                                            transition: 'background-color 0.2s ease'
                                        }}
                                        onClick={handleCall}
                                        disabled={!valid}
                                    >
                                        <i className="bi bi-telephone-fill text-white" style={{ fontSize: '1.1rem' }}></i>
                                    </button>
                                ) : (
                                    <button
                                        className="btn rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                                        style={{ width: 'clamp(46px, 15vw, 56px)', height: 'clamp(46px, 15vw, 56px)', backgroundColor: '#d52b1e' }}
                                        onClick={endCall}
                                        title="End call"
                                    >
                                        <i className="bi bi-telephone-x-fill text-white" style={{ fontSize: '1.1rem' }}></i>
                                    </button>
                                )}

                                <button
                                    className="btn text-muted border-0 p-1"
                                    style={{ width: '36px', visibility: localDigits ? 'visible' : 'hidden' }}
                                    onClick={handleBackspace}
                                    title="Backspace"
                                    disabled={isBusy}
                                >
                                    <i className="bi bi-backspace"></i>
                                </button>
                            </div>

                            {isBusy && (
                                <div className="text-center mt-2">
                                    <span className="badge rounded-pill px-2 py-1" style={{ backgroundColor: '#fff3e0', color: '#ef6c00', fontSize: '0.68rem' }}>
                                        Call in progress — {callState.status}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ---------------- Call Log Column ---------------- */}
                <div className="col-12 col-lg-8">
                    <CallLogPanel refreshToken={refreshToken} onRedial={handleRedial} />
                </div>
            </div>

            <style>{`
                .keypad-btn { transition: background-color 0.15s ease, transform 0.1s ease; }
                .keypad-btn:active { transform: scale(0.94); background-color: #e2e8f0 !important; }
            `}</style>
        </div>
    );
};

export default Dialer;