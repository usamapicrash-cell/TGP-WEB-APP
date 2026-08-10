import React, { useState, useRef, useEffect } from 'react';
import * as fabric from 'fabric';
import api from '../../../../api/axios';
import { toast } from 'react-hot-toast';

const DrawingTab = ({ orderId, onUpdate }) => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const fabricCanvasRef = useRef(null);

    const [canvasMounted, setCanvasMounted] = useState(false);
    const [saving, setSaving] = useState(false);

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

    // Ref callback: fires exactly when the <canvas> DOM node mounts.
    // (This avoids the classic bug where a useEffect with [] runs before
    // the canvas element actually exists in the DOM.)
    const setCanvasRef = (node) => {
        canvasRef.current = node;
        if (node) setCanvasMounted(true);
    };

    // Initialize Fabric Canvas once the <canvas> node is actually mounted
    useEffect(() => {
        if (!canvasMounted || !canvasRef.current || !containerRef.current) return;
        if (fabricCanvasRef.current) return; // guard against double-init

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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [canvasMounted]);

    // Tool / brush switch handler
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

    // Admin can save to either "Before Work" or "During Work" media stage
    const handleSaveSketch = async (stage) => {
        if (!orderId) return toast.error("No job selected");

        const canvas = fabricCanvasRef.current;
        if (!canvas) return;

        const toastId = toast.loading(`Saving sketch to ${stage === 'before' ? 'Before Work' : 'During Work'}...`);
        setSaving(true);

        try {
            const dataUrl = canvas.toDataURL({ format: 'png', quality: 1 });
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], `sketch_${orderId}_${Date.now()}.png`, { type: "image/png" });

            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', stage);

            await api.post(`/jobs/${orderId}/media`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Sketch saved successfully!", { id: toastId });
            handleClearCanvas();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Error saving sketch", error);
            toast.error("Failed to save sketch", { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="card border-0 shadow-sm p-3 p-sm-4 mb-4 animate__animated animate__fadeIn">
            <div className="mb-3">
                <h6 className="fw-bold mb-1 fs-6">Drawing</h6>
                <p className="text-muted small mb-0">Draw shapes, add text dimensions, and save to the job's media.</p>
            </div>

            {/* Toolbar */}
            <div className="d-flex align-items-center justify-content-between mb-2 bg-white p-2 rounded-3 shadow-sm border overflow-auto">
                <div className="d-flex gap-1">
                    {tools.map(tool => (
                        <button
                            key={tool.id}
                            className={`btn btn-sm d-flex align-items-center gap-1 fw-bold ${activeTool === tool.id ? 'btn-primary' : 'btn-light text-muted'}`}
                            onClick={() => handleToolSelect(tool.id)}
                        >
                            <i className={`bi ${tool.icon}`}></i>
                            <span>{tool.label}</span>
                        </button>
                    ))}
                </div>

                <div className="border-start ps-2 ms-1 d-flex gap-1">
                    <button className="btn btn-sm btn-outline-danger" title="Delete Selected" onClick={handleDeleteSelected}>
                        <i className="bi bi-x-square"></i>
                    </button>
                    <button className="btn btn-sm btn-danger" title="Clear All" onClick={handleClearCanvas}>
                        <i className="bi bi-trash"></i>
                    </button>
                </div>
            </div>

            {/* Styling Options */}
            <div className="d-flex justify-content-between align-items-center mb-3 px-2 bg-white p-2 rounded-3 border shadow-sm flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small fw-bold">COLOR:</span>
                    <div className="d-flex gap-2">
                        {colors.map(c => (
                            <div
                                key={c}
                                onClick={() => handleColorChange(c)}
                                style={{
                                    width: '24px',
                                    height: '24px',
                                    backgroundColor: c,
                                    borderRadius: '50%',
                                    border: activeColor === c ? '2px solid #000' : '1px solid #ccc',
                                    cursor: 'pointer'
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small fw-bold">STROKE:</span>
                    <input
                        type="range"
                        className="form-range"
                        min="1"
                        max="10"
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                        style={{ width: '100px' }}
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
            </div>

            {/* Save Buttons - admin can pick which stage to file the sketch under */}
            <div className="d-flex flex-column flex-sm-row gap-2">
                <button
                    onClick={() => handleSaveSketch('before')}
                    disabled={!orderId || saving}
                    className="btn flex-fill py-3 fw-bold text-white shadow-lg border-0"
                    style={{ backgroundColor: '#2b3b6c', borderRadius: '12px' }}
                >
                    {saving ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-cloud-arrow-up-fill me-2"></i>}
                    Save to Before Work
                </button>
                <button
                    onClick={() => handleSaveSketch('during')}
                    disabled={!orderId || saving}
                    className="btn flex-fill py-3 fw-bold text-white shadow-lg border-0"
                    style={{ backgroundColor: '#0d6efd', borderRadius: '12px' }}
                >
                    {saving ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-cloud-arrow-up-fill me-2"></i>}
                    Save to During Work
                </button>
            </div>
        </div>
    );
};

export default DrawingTab;