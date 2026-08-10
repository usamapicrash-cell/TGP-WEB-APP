import React, { useState, useRef, useEffect } from 'react';
import * as fabric from 'fabric';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Spinner } from 'react-bootstrap';
import { toast } from 'react-hot-toast';

const GlazierDrawing = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();

    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const fabricCanvasRef = useRef(null);

    const [assignedJobs, setAssignedJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(jobId || "");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [canvasMounted, setCanvasMounted] = useState(false);

    const [activeTool, setActiveTool] = useState('Pen');
    const [activeColor, setActiveColor] = useState('#212529');
    const [strokeWidth, setStrokeWidth] = useState(3);

    const tools = [
        { id: 'Select', label: 'Select/Move', icon: 'bi-cursor-fill' },
        { id: 'Pen', label: 'Draw', icon: 'bi-pencil-fill' },
        { id: 'Rectangle', label: 'Box', icon: 'bi-square' },
        { id: 'Circle', label: 'Circle', icon: 'bi-circle' },
        { id: 'Line', label: 'Line', icon: 'bi-dash-lg' },
        { id: 'Text', label: 'Text', icon: 'bi-fonts' },
        { id: 'Erase', label: 'Erase', icon: 'bi-eraser-fill' },
    ];

    const colors = ['#212529', '#0d6efd', '#198754', '#dc3545', '#ffc107', '#ffffff'];

    // 1. Fetch Jobs
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await api.post('/jobs/glazier/all');
                const jobs = res.data.jobs || res.data;
                setAssignedJobs(jobs);
            } catch (err) {
                console.error("Failed to fetch jobs", err);
                toast.error("Failed to load jobs");
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    // 2. Initialize Fabric Canvas
    useEffect(() => {
        if (!canvasMounted || !canvasRef.current || !containerRef.current) return;
        if (fabricCanvasRef.current) return;

        const width = containerRef.current.clientWidth || 800;
        const height = containerRef.current.clientHeight || 450;

        const canvas = new fabric.Canvas(canvasRef.current, {
            width,
            height,
            backgroundColor: '#ffffff',
            isDrawingMode: activeTool === 'Pen',
        });

        const pencil = new fabric.PencilBrush(canvas);
        pencil.color = activeColor;
        pencil.width = strokeWidth;
        canvas.freeDrawingBrush = pencil;

        fabricCanvasRef.current = canvas;

        const handleResize = () => {
            if (fabricCanvasRef.current && containerRef.current) {
                fabricCanvasRef.current.setDimensions({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight,
                });
                fabricCanvasRef.current.renderAll();
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            canvas.dispose();
            fabricCanvasRef.current = null;
        };
    }, [canvasMounted]);

    const setCanvasRef = (node) => {
        canvasRef.current = node;
        if (node) {
            setCanvasMounted(true);
        }
    };

    // 3. Dynamic Tool/Brush Switch Handler
    useEffect(() => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        if (activeTool === 'Pen') {
            canvas.isDrawingMode = true;
            if (!canvas.freeDrawingBrush) {
                canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
            }
            canvas.freeDrawingBrush.color = activeColor;
            canvas.freeDrawingBrush.width = Number(strokeWidth);
        } else {
            canvas.isDrawingMode = false;
        }

        if (activeTool === 'Erase') {
            const activeObj = canvas.getActiveObject();
            if (activeObj) {
                canvas.remove(activeObj);
                canvas.discardActiveObject();
                canvas.renderAll();
            }
        }
    }, [activeTool, activeColor, strokeWidth]);

    const handleColorChange = (color) => {
        setActiveColor(color);
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        if (canvas.freeDrawingBrush) {
            canvas.freeDrawingBrush.color = color;
        }

        const activeObj = canvas.getActiveObject();
        if (activeObj) {
            if (activeObj.type === 'i-text') {
                activeObj.set({ fill: color });
            } else {
                activeObj.set({ stroke: color });
            }
            canvas.renderAll();
        }
    };

    const addShape = (shapeType) => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        canvas.isDrawingMode = false;
        setActiveTool('Select');

        let shape;
        const width = canvas.getWidth();
        const height = canvas.getHeight();
        const posX = width / 2;
        const posY = height / 2;

        if (shapeType === 'Rectangle') {
            shape = new fabric.Rect({
                left: posX - 60,
                top: posY - 50,
                fill: 'transparent',
                stroke: activeColor,
                strokeWidth: strokeWidth,
                width: 120,
                height: 100,
            });
        } else if (shapeType === 'Circle') {
            shape = new fabric.Circle({
                left: posX - 40,
                top: posY - 40,
                fill: 'transparent',
                stroke: activeColor,
                strokeWidth: strokeWidth,
                radius: 40,
            });
        } else if (shapeType === 'Line') {
            shape = new fabric.Line([posX - 75, posY, posX + 75, posY], {
                stroke: activeColor,
                strokeWidth: strokeWidth,
            });
        } else if (shapeType === 'Text') {
            shape = new fabric.IText('1200mm', {
                left: posX - 40,
                top: posY,
                fontFamily: 'Arial',
                fill: activeColor,
                fontSize: 22,
            });
        }

        if (shape) {
            canvas.add(shape);
            canvas.setActiveObject(shape);
            canvas.renderAll();
        }
    };

    const handleToolSelect = (toolId) => {
        setActiveTool(toolId);
        if (['Rectangle', 'Circle', 'Line', 'Text'].includes(toolId)) {
            addShape(toolId);
        }
    };

    const handleClearCanvas = () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        canvas.clear();
        canvas.backgroundColor = '#ffffff';
        canvas.renderAll();
    };

    const handleDeleteSelected = () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return;
        const activeObjects = canvas.getActiveObjects();
        if (activeObjects.length) {
            activeObjects.forEach(obj => canvas.remove(obj));
            canvas.discardActiveObject();
            canvas.renderAll();
        }
    };

    const handleSaveSketch = async () => {
        if (!selectedJobId) return toast.error("Please select a job first");

        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const toastId = toast.loading("Saving sketch to Before Work...");
        setSaving(true);

        try {
            const dataUrl = canvas.toDataURL({ format: 'png', quality: 1 });
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], `sketch_${selectedJobId}_${Date.now()}.png`, { type: "image/png" });

            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', 'before');

            await api.post(`/jobs/${selectedJobId}/media`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Sketch saved to Media successfully!", { id: toastId });
            handleClearCanvas();
        } catch (error) {
            console.error("Error saving sketch", error);
            toast.error("Failed to save sketch", { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    const handleJobSelect = (id) => {
        setSelectedJobId(id);
        navigate(`/glazier/drawing/${id}`, { replace: true });
    };

    return (
        <div className="container-fluid px-3 pb-5" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <div className="pt-4 mb-3">
                <h4 className="fw-bold m-0 text-dark">DRAWING</h4>
                <p className="text-muted small">Draw shapes, add text dimensions, and save to Before Work.</p>
            </div>

            {/* Job Selection */}
            <div className="mb-4">
                <label className="small fw-bold text-muted text-uppercase mb-2 d-block">Select Active Job</label>
                {loading ? (
                    <div className="d-flex align-items-center gap-2 text-muted small">
                        <Spinner animation="border" size="sm" /> Loading jobs...
                    </div>
                ) : (
                    <div className="d-flex gap-2 overflow-auto pb-2 custom-scrollbar">
                        {assignedJobs.map(job => (
                            <div
                                key={job.id}
                                onClick={() => handleJobSelect(job.id)}
                                className={`p-2 px-3 rounded-3 border transition-all ${selectedJobId == job.id ? 'bg-primary text-white border-primary shadow' : 'bg-white text-dark border-light shadow-sm'}`}
                                style={{ minWidth: '160px', cursor: 'pointer' }}
                            >
                                <div className={`small fw-bold ${selectedJobId == job.id ? 'text-white-100' : 'text-muted'}`}>
                                    {job.job_number ? job.job_number.replace(/^JB-?/, '') : job.lead?.order_no?.replace(/^JB-?/, '')}
                                </div>
                                <div className="fw-bold text-truncate" style={{ maxWidth: '140px' }}>
                                    {job.lead?.client_name || job.title || 'No Name'}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={!selectedJobId ? "opacity-50 pointer-events-none" : ""}>
                {/* Toolbar */}
                <div className="d-flex align-items-center justify-content-between mb-2 bg-white p-2 rounded-3 shadow-sm border overflow-auto">
                    <div className="d-flex gap-1">
                        {tools.map(tool => (
                            <button
                                key={tool.id}
                                className={`btn btn-sm d-flex align-items-center gap-1 fw-bold ${activeTool === tool.id ? 'btn-primary' : 'btn-light text-muted'}`}
                                onClick={() => handleToolSelect(tool.id)}
                                style={{ whiteSpace: 'nowrap' }}
                            >
                                <i className={`bi ${tool.icon}`}></i>
                                <span>{tool.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="border-start ps-2 ms-1 d-flex gap-1 flex-shrink-0">
                        <button className="btn btn-sm btn-outline-danger" title="Delete Selected" onClick={handleDeleteSelected}>
                            <i className="bi bi-x-square"></i>
                        </button>
                        <button className="btn btn-sm btn-danger" title="Clear All" onClick={handleClearCanvas}>
                            <i className="bi bi-trash"></i>
                        </button>
                    </div>
                </div>

                {/* Styling Options - Responsive Flex Fix */}
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 px-2 bg-white p-2 rounded-3 border shadow-sm">
                    <div className="d-flex align-items-center gap-2">
                        <span className="text-muted small fw-bold">COLOR:</span>
                        <div className="d-flex gap-1 gap-sm-2">
                            {colors.map(c => (
                                <div
                                    key={c}
                                    onClick={() => handleColorChange(c)}
                                    style={{
                                        width: '22px',
                                        height: '22px',
                                        backgroundColor: c,
                                        borderRadius: '50%',
                                        border: activeColor === c ? '2px solid #000' : '1px solid #ccc',
                                        cursor: 'pointer',
                                        flexShrink: 0
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ minWidth: '140px' }}>
                        <span className="text-muted small fw-bold">STROKE:</span>
                        <input
                            type="range"
                            className="form-range flex-grow-1"
                            min="1"
                            max="10"
                            value={strokeWidth}
                            onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                            style={{ minWidth: '60px' }}
                        />
                    </div>
                </div>

                {/* Canvas Container */}
                <div
                    ref={containerRef}
                    className="bg-white rounded-4 border mb-4 shadow-sm overflow-hidden"
                    style={{ width: '100%', height: '52vh', position: 'relative' }}
                >
                    <canvas ref={setCanvasRef} />
                    {loading && (
                        <div
                            className="d-flex align-items-center justify-content-center"
                            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(255,255,255,0.7)' }}
                        >
                            <Spinner animation="border" variant="primary" />
                        </div>
                    )}
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSaveSketch}
                    disabled={!selectedJobId || saving}
                    className="btn w-100 py-3 fw-bold text-white shadow-lg border-0"
                    style={{ backgroundColor: '#2b3b6c', borderRadius: '12px' }}
                >
                    {saving ? <Spinner size="sm" className="me-2" /> : <i className="bi bi-cloud-arrow-up-fill me-2"></i>}
                    Save to Before Work
                </button>
            </div>
        </div>
    );
};

export default GlazierDrawing;