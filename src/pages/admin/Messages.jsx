import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { Modal } from 'react-bootstrap';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { toast } from 'react-hot-toast';

const Messages = () => {
    const [conversations, setConversations] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedConv, setSelectedConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [currentUserId, setCurrentUserId] = useState(null);
    
    const [showSketchModal, setShowSketchModal] = useState(false);
    const [strokeColor, setStrokeColor] = useState("#2b3a67");
    const [strokeWidth, setStrokeWidth] = useState(4);
    
    const canvasRef = useRef(null);
    const chatEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const prevMsgLength = useRef(0);

    const STORAGE_BASE_URL = import.meta.env.VITE_STORAGE_URL;

    useEffect(() => { fetchConversations(); }, []);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/chat/conversations');
            const data = res.data.success ? res.data.data : (Array.isArray(res.data) ? res.data : []);
            setConversations(data);
        } catch (error) { console.error("Error", error); } 
        finally { setLoading(false); }
    };

    const selectConversation = async (conv) => {
        setSelectedConv(conv);
        fetchChat(conv.id, conv.glazier_id);
    };

    const fetchChat = async (jobId, glazierId) => {
        try {
            const url = glazierId ? `/jobs/${jobId}/chat?glazier_id=${glazierId}` : `/jobs/${jobId}/chat`;
            const res = await api.get(url);
            if (res.data.success) {
                setMessages(res.data.chats);
                setCurrentUserId(res.data.current_user_id);
            }
        } catch (error) { setMessages([]); }
    };

    useEffect(() => {
        let interval;
        if (selectedConv?.id) {
            interval = setInterval(() => fetchChat(selectedConv.id, selectedConv.glazier_id), 5000);
        }
        return () => clearInterval(interval);
    }, [selectedConv?.id, selectedConv?.glazier_id]);

    const handleSendMessage = async (e, customData = null) => {
        if (e) e.preventDefault();
        if (!customData && !newMessage.trim()) return;

        try {
            const formData = customData || new FormData();
            if (!customData) {
                formData.append('message', newMessage);
            }
            if (selectedConv?.glazier_id) {
                formData.append('glazier_id', selectedConv.glazier_id);
            }
            
            const res = await api.post(`/jobs/${selectedConv.id}/chat`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.chat) {
                setNewMessage("");
                fetchChat(selectedConv.id, selectedConv.glazier_id);
                fetchConversations();
            }
        } catch (error) { toast.error("Send failed"); }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('message', 'Sent an attachment');
        formData.append('attachment', file);
        if (selectedConv?.glazier_id) formData.append('glazier_id', selectedConv.glazier_id);
        handleSendMessage(null, formData);
        e.target.value = null; 
    };

    const sendSketch = async () => {
        const image = await canvasRef.current.exportImage("png");
        const res = await fetch(image);
        const blob = await res.blob();
        const formData = new FormData();
        formData.append('message', 'Sent a site sketch');
        formData.append('attachment', blob, 'sketch.png');
        if (selectedConv?.glazier_id) formData.append('glazier_id', selectedConv.glazier_id);
        handleSendMessage(null, formData);
        setShowSketchModal(false);
    };

    useEffect(() => {
        if (messages.length > prevMsgLength.current) {
            chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
        prevMsgLength.current = messages.length;
    }, [messages]);

    const filteredConversations = conversations.filter(conv => 
        conv.lead?.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.lead?.lead_number?.includes(searchTerm) ||
        conv.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid py-2 py-md-3" style={{ height: 'calc(100vh - 80px)', minHeight: '500px' }}>
            <div className="row g-0 shadow-lg rounded-3 border bg-white h-100 overflow-hidden">
                
                {/* --- LEFT SIDEBAR --- */}
                <div className={`col-12 col-md-5 col-lg-4 border-end d-flex flex-column h-100 bg-light ${selectedConv ? 'd-none d-md-flex' : 'd-flex'}`}>
                    <div className="p-3 border-bottom bg-white">
                        <h5 className="mb-2 fw-bold text-primary">Chat Messages</h5>
                        <input 
                            type="text" 
                            className="form-control bg-light border shadow-none rounded-pill px-3 fs-6" 
                            placeholder="Search customer or glazier..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                        />
                    </div>
                    <div className="flex-grow-1 overflow-auto">
                        {filteredConversations.length === 0 ? (
                            <div className="text-center p-4 text-muted">No conversations found.</div>
                        ) : (
                            filteredConversations.map((conv) => {
                                const uniqueKey = `${conv.id}-${conv.glazier_id || 'none'}`;
                                const isSelected = selectedConv?.id === conv.id && selectedConv?.glazier_id === conv.glazier_id;
                                
                                return (
                                    <div key={uniqueKey} onClick={() => selectConversation(conv)}
                                        className={`p-3 border-bottom cursor-pointer ${isSelected ? 'bg-white' : ''}`}
                                        style={{ borderLeft: isSelected ? '4px solid #34497e' : '4px solid transparent', cursor: 'pointer' }}>
                                        <div className="d-flex align-items-center">
                                            <div className="avatar-main me-3 flex-shrink-0">
                                                {conv.lead?.customer_name ? conv.lead.customer_name.charAt(0).toUpperCase() : 'C'}
                                            </div>
                                            <div className="w-100 overflow-hidden">
                                                <div className="d-flex justify-content-between align-items-center mb-1">
                                                    <h6 className="mb-0 fw-bold text-truncate me-2" style={{ fontSize: '0.95rem' }}>
                                                        {conv.lead?.customer_name || 'Customer'}
                                                    </h6>
                                                    <small className="text-muted flex-shrink-0" style={{ fontSize: '11px' }}>
                                                        {conv.lead?.lead_number}
                                                    </small>
                                                </div>
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <small className="text-muted text-truncate d-block" style={{ fontSize: '0.8rem', maxWidth: '70%' }}>
                                                        {conv.last_msg || "No messages yet"}
                                                    </small>
                                                    <span className="badge bg-light text-primary border" style={{ fontSize: '10px' }}>
                                                        {conv.display_name}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* --- RIGHT CHAT AREA --- */}
                <div className={`col-12 col-md-7 col-lg-8 d-flex flex-column h-100 bg-white ${!selectedConv ? 'd-none d-md-flex' : 'd-flex'}`}>
                    {selectedConv ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-2 p-sm-3 border-bottom d-flex align-items-center justify-content-between bg-white shadow-sm">
                                <div className="d-flex align-items-center me-2 overflow-hidden">
                                    <button 
                                        className="btn btn-sm btn-light border-0 me-2 d-md-none rounded-circle" 
                                        onClick={() => setSelectedConv(null)}
                                    >
                                        <i className="bi bi-arrow-left fs-5"></i>
                                    </button>
                                    
                                    <div className="avatar-sm bg-primary text-white me-2 me-sm-3 shadow-sm flex-shrink-0">
                                        {selectedConv.lead?.customer_name?.charAt(0).toUpperCase() || 'C'}
                                    </div>
                                    <div className="text-truncate">
                                        <h6 className="mb-0 fw-bold text-truncate">{selectedConv.lead?.customer_name}</h6>
                                        <small className="text-muted d-block text-truncate" style={{ fontSize: '11px' }}>
                                            Lead: {selectedConv.lead?.lead_number} | Glazier: <strong>{selectedConv.display_name}</strong>
                                        </small>
                                    </div>
                                </div>
                                
                                <div className="d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
                                    <button className="btn btn-light btn-sm rounded-circle p-2" onClick={() => fileInputRef.current.click()} title="Attach File">
                                        <i className="bi bi-paperclip text-primary fs-6"></i>
                                    </button>
                                </div>
                            </div>

                            {/* Chat Viewport */}
                            <div className="flex-grow-1 p-3 p-sm-4 overflow-auto bg-light chat-viewport" style={{ background: '#f8f9fa' }}>
                                <input type="file" ref={fileInputRef} hidden onChange={handleFileUpload} accept="image/*" />
                                {messages.length > 0 ? messages.map((msg) => {
                                    const isMe = msg.sender_id === currentUserId;
                                    return (
                                        <div key={msg.id} className={`d-flex mb-3 ${isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                                            <div className={`p-3 rounded-4 shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-white text-dark border'}`} style={{ maxWidth: '85%' }}>
                                                <div style={{ fontSize: '0.9rem', wordBreak: 'break-word' }}>{msg.message}</div>
                                                {msg.attachment && (
                                                    <div className="mt-2">
                                                        <img 
                                                            src={msg.attachment.startsWith('http') ? msg.attachment : `${STORAGE_BASE_URL}/${msg.attachment}`} 
                                                            className="rounded-3 img-fluid border bg-white" 
                                                            alt="attachment" 
                                                            style={{ maxHeight: '200px', objectFit: 'cover' }} 
                                                        />
                                                    </div>
                                                )}
                                                <div className={`text-end mt-1 ${isMe ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '0.65rem' }}>
                                                    {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }) : (
                                    <div className="h-100 d-flex flex-column align-items-center justify-content-center text-muted opacity-50">
                                        <i className="bi bi-chat-dots display-4"></i>
                                        <p className="mt-2">No messages with {selectedConv.display_name} yet.</p>
                                    </div>
                                )}
                                <div ref={chatEndRef} />
                            </div>

                            {/* Chat Input Area */}
                            <div className="p-2 p-sm-3 bg-white border-top">
                                <form onSubmit={handleSendMessage} className="d-flex align-items-center gap-2">
                                    <input 
                                        type="text" 
                                        className="form-control rounded-pill border bg-light px-3 px-sm-4" 
                                        placeholder={`Message ${selectedConv.display_name}...`} 
                                        value={newMessage} 
                                        onChange={(e) => setNewMessage(e.target.value)} 
                                        style={{ height: '42px' }} 
                                    />
                                    <button 
                                        type="submit" 
                                        disabled={!newMessage.trim()} 
                                        className={`btn rounded-circle p-0 d-flex align-items-center justify-content-center flex-shrink-0 ${newMessage.trim() ? 'btn-primary shadow-sm' : 'btn-light'}`} 
                                        style={{ width: '42px', height: '42px' }}
                                    >
                                        <i className="bi bi-send-fill fs-6"></i>
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="h-100 d-flex align-items-center justify-content-center flex-column text-muted bg-light p-3 text-center">
                            <i className="bi bi-chat-left-dots display-4 opacity-25 mb-3"></i>
                            <h5 className="fw-bold text-dark">Welcome to Messenger</h5>
                            <p className="small">Please select a conversation from the sidebar to start chatting.</p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .avatar-main { width: 40px; height: 40px; background: #34497e; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; }
                .avatar-sm { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; }
                .chat-viewport::-webkit-scrollbar { width: 5px; }
                .chat-viewport::-webkit-scrollbar-thumb { background: #cbd5e0; border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default Messages;