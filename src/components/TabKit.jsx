// src/components/TabKit.jsx
// Shared look for all lead / work-order tabs (Media, Drawing, POs, Payments, SiteVisits, Notes, History).
// Same visual language as the Details tab: icon-chip card headers, soft tiles, navy buttons, pill badges.
import React from 'react';

export const NAVY = '#2b3a67';

/* ---------------------------------------------------------------
   Styles (render <TabStyles /> once at the root of every tab)
   --------------------------------------------------------------- */
export const TabStyles = () => (
    <style>{`
        /* ===== Card ===== */
        .tk-card {
            background: #fff; border: 1px solid #eef1f5; border-radius: 16px;
            box-shadow: 0 1px 2px rgba(16,24,40,.04), 0 6px 18px rgba(16,24,40,.04);
        }
        .tk-card-head {
            display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
            padding: 16px 20px 0;
        }
        .tk-chip-icon {
            width: 36px; height: 36px; border-radius: 11px; flex-shrink: 0;
            display: inline-flex; align-items: center; justify-content: center;
            background: #f1f4f9; color: ${NAVY}; font-size: 1rem;
        }
        .tk-title { font-size: .7rem; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: #8793a6; line-height: 1.2; }
        .tk-subtitle { font-size: .78rem; color: #94a3b8; margin-top: 2px; }
        .tk-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .tk-body { padding: 16px 20px 20px; }
        .tk-body-flush { padding: 12px 0 0; }

        /* ===== Buttons ===== */
        .tk-btn {
            height: 38px; padding: 0 16px; border-radius: 10px; border: 1px solid transparent;
            display: inline-flex; align-items: center; justify-content: center; gap: 8px;
            font-size: .82rem; font-weight: 600; white-space: nowrap; cursor: pointer;
            transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease, transform .08s ease;
        }
        .tk-btn:active:not(:disabled) { transform: scale(.98); }
        .tk-btn:disabled { opacity: .6; cursor: not-allowed; }
        .tk-btn-primary { background: ${NAVY}; color: #fff; box-shadow: 0 4px 10px rgba(43,58,103,.25); }
        .tk-btn-primary:hover:not(:disabled) { background: #232f55; }
        .tk-btn-outline { background: #fff; color: #334155; border-color: #dfe5ee; }
        .tk-btn-outline:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
        .tk-btn-danger { background: #dc3545; color: #fff; }
        .tk-btn-danger:hover:not(:disabled) { background: #bb2d3b; }
        .tk-btn-sm { height: 32px; padding: 0 12px; font-size: .78rem; border-radius: 9px; }
        .tk-icon-btn {
            width: 32px; height: 32px; border-radius: 9px; border: 1px solid #e5e9f0; background: #fff; color: #64748b;
            display: inline-flex; align-items: center; justify-content: center; font-size: .9rem; cursor: pointer;
            transition: all .15s ease; text-decoration: none;
        }
        .tk-icon-btn:hover:not(:disabled) { background: #f1f4f9; color: ${NAVY}; border-color: #d5dce8; }
        .tk-icon-btn.danger:hover:not(:disabled) { background: #fde8e6; color: #d52b1e; border-color: #f6c9c5; }
        .tk-icon-btn.bare { border-color: transparent; background: transparent; }

        /* ===== Pills ===== */
        .tk-pill {
            display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px;
            font-size: .66rem; font-weight: 700; letter-spacing: .03em; text-transform: uppercase; white-space: nowrap;
        }
        .tk-pill.tone-neutral { background: #eef1f5; color: #64748b; }
        .tk-pill.tone-primary { background: rgba(43,58,103,.1); color: ${NAVY}; }
        .tk-pill.tone-success { background: #e3f6e8; color: #198754; }
        .tk-pill.tone-warning { background: #fff3d6; color: #b7791f; }
        .tk-pill.tone-danger  { background: #fde8e6; color: #d52b1e; }
        .tk-pill.tone-info    { background: #e3f2fd; color: #0b73c9; }
        .tk-pill.tone-purple  { background: #f3e8ff; color: #7c3aed; }

        /* ===== Tiles (soft inner blocks) ===== */
        .tk-tile { background: #f8fafc; border: 1px solid #eef1f5; border-radius: 14px; }

        /* ===== Stat card ===== */
        .tk-stat { padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; height: 100%; }
        .tk-stat-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .tk-stat-label { font-size: .68rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #8793a6; }
        .tk-stat-value { font-size: 1.55rem; font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
        .tk-stat-icon { width: 38px; height: 38px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.05rem; }
        .tk-stat.tone-primary .tk-stat-icon { background: rgba(43,58,103,.1); color: ${NAVY}; }
        .tk-stat.tone-primary .tk-stat-value { color: ${NAVY}; }
        .tk-stat.tone-success .tk-stat-icon { background: #e3f6e8; color: #198754; }
        .tk-stat.tone-success .tk-stat-value { color: #198754; }
        .tk-stat.tone-danger .tk-stat-icon { background: #fde8e6; color: #d52b1e; }
        .tk-stat.tone-danger .tk-stat-value { color: #d52b1e; }
        .tk-stat.tone-warning .tk-stat-icon { background: #fff3d6; color: #b7791f; }
        .tk-stat.tone-warning .tk-stat-value { color: #b7791f; }
        .tk-stat-foot { font-size: .72rem; color: #94a3b8; }
        .tk-progress { height: 6px; border-radius: 6px; background: #eef1f5; overflow: hidden; }
        .tk-progress > span { display: block; height: 100%; border-radius: 6px; background: #198754; transition: width .4s ease; }

        /* ===== Table ===== */
        .tk-table { width: 100%; margin: 0; border-collapse: separate; border-spacing: 0; }
        .tk-table th {
            font-size: .66rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #8793a6;
            background: #f8fafc; padding: 11px 16px; border-top: 1px solid #eef1f5; border-bottom: 1px solid #eef1f5; white-space: nowrap;
        }
        .tk-table td { padding: 14px 16px; border-bottom: 1px solid #f1f4f8; vertical-align: middle; font-size: .85rem; color: #334155; }
        .tk-table tbody tr:last-child td { border-bottom: 0; }
        .tk-table tbody tr:hover td { background: #fafbfd; }
        .tk-table .text-end, .tk-table th.text-end { text-align: right; }
        .tk-table-wrap { overflow-x: auto; }

        /* ===== Empty state ===== */
        .tk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 36px 20px; gap: 4px; }
        .tk-empty-icon {
            width: 58px; height: 58px; border-radius: 50%; background: #f1f4f9; color: #94a3b8;
            display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-bottom: 8px;
        }
        .tk-empty-title { font-weight: 700; color: #475569; font-size: .92rem; }
        .tk-empty-text { color: #94a3b8; font-size: .8rem; }

        /* ===== Avatar ===== */
        .tk-avatar {
            width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;
            background: rgba(43,58,103,.1); color: ${NAVY}; font-weight: 700; font-size: .72rem;
        }

        /* ===== Skeleton ===== */
        .tk-skel {
            border-radius: 6px; background: linear-gradient(90deg, #eef1f4 25%, #e3e7eb 50%, #eef1f4 75%);
            background-size: 200% 100%; animation: tk-shimmer 1.4s infinite;
        }
        @keyframes tk-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

        @media (max-width: 575.98px) {
            .tk-card-head { padding: 14px 14px 0; }
            .tk-body { padding: 14px; }
            .tk-table th, .tk-table td { padding: 11px 12px; }
        }
    `}</style>
);

/* ---------------------------------------------------------------
   Components
   --------------------------------------------------------------- */
export const SectionCard = ({ icon, title, subtitle, action, children, className = '', bodyClassName = '', flush = false }) => (
    <div className={`tk-card ${className}`}>
        {(title || action) && (
            <div className="tk-card-head">
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                    {icon && <span className="tk-chip-icon"><i className={`bi ${icon}`}></i></span>}
                    <div style={{ minWidth: 0 }}>
                        {title && <div className="tk-title">{title}</div>}
                        {subtitle && <div className="tk-subtitle">{subtitle}</div>}
                    </div>
                </div>
                {action && <div className="tk-head-actions">{action}</div>}
            </div>
        )}
        <div className={flush ? 'tk-body-flush' : `tk-body ${bodyClassName}`}>{children}</div>
    </div>
);

export const Pill = ({ tone = 'neutral', icon, children, className = '' }) => (
    <span className={`tk-pill tone-${tone} ${className}`}>
        {icon && <i className={`bi ${icon}`}></i>}
        {children}
    </span>
);

export const EmptyState = ({ icon = 'bi-inbox', title, text, action }) => (
    <div className="tk-empty">
        <div className="tk-empty-icon"><i className={`bi ${icon}`}></i></div>
        {title && <div className="tk-empty-title">{title}</div>}
        {text && <div className="tk-empty-text">{text}</div>}
        {action && <div className="mt-3">{action}</div>}
    </div>
);

export const StatCard = ({ label, value, icon, tone = 'primary', footer, progress }) => (
    <div className={`tk-card tk-stat tone-${tone}`}>
        <div className="tk-stat-top">
            <span className="tk-stat-label">{label}</span>
            <span className="tk-stat-icon"><i className={`bi ${icon}`}></i></span>
        </div>
        <div className="tk-stat-value">{value}</div>
        {typeof progress === 'number' && (
            <div className="tk-progress"><span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} /></div>
        )}
        {footer && <div className="tk-stat-foot">{footer}</div>}
    </div>
);

export const getInitials = (name) =>
    (name || '?')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('') || '?';