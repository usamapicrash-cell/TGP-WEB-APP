import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import NexmoClient from 'nexmo-client';
import api from '../api/axios';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const CallContext = createContext();

export const CallProvider = ({ children }) => {
    const [callState, setCallState] = useState({
        status: 'idle', // idle | calling | ringing | incoming | active
        phoneNumber: null,
        clientName: null,
        isMuted: false,
    });
    const [showCallWidget, setShowCallWidget] = useState(false);
    const [missedCalls, setMissedCalls] = useState([]);
    const [unreadMissedCount, setUnreadMissedCount] = useState(0);

    const nexmoClientRef = useRef(null);
    const voiceAppRef = useRef(null);
    const activeCallRef = useRef(null);
    const activeConversationUuidRef = useRef(null);
    const phoneNumberRef = useRef(null);
    const isCleaningUpRef = useRef(false);
    const incomingTimeoutRef = useRef(null);
    const echoInstanceRef = useRef(null);
    const remoteAudioRef = useRef(null);
    const isMountedRef = useRef(true);
    const isOutboundCallActiveRef = useRef(false);
    const currentUserIdRef = useRef(null);

    const fetchMissedCalls = async () => {
        try {
            const res = await api.get('/communications/missed-calls');
            if (!isMountedRef.current) return;
            setMissedCalls(res.data?.data || []);
            setUnreadMissedCount(res.data?.unread_count || 0);
        } catch (e) {
            console.error('Missed calls fetch error:', e);
        }
    };

    const markMissedCallsSeen = async () => {
        try {
            await api.post('/communications/call-logs/mark-seen');
            if (!isMountedRef.current) return;
            setUnreadMissedCount(0);
            setMissedCalls(prev => prev.map(c => ({ ...c, is_seen: true })));
        } catch (e) {}
    };

    useEffect(() => {
        fetchMissedCalls();
    }, []);

    useEffect(() => {
        phoneNumberRef.current = callState.phoneNumber;
    }, [callState.phoneNumber]);

    const clearIncomingTimer = () => {
        if (incomingTimeoutRef.current) {
            clearTimeout(incomingTimeoutRef.current);
            incomingTimeoutRef.current = null;
        }
    };

    const safeString = (val, fallback = '') => {
        if (!val) return fallback;
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        if (typeof val === 'object') {
            return val.number || val.display_name || val.name || val.id || fallback;
        }
        return fallback;
    };

    useEffect(() => {
        api.get('/user')
            .then(res => { currentUserIdRef.current = res.data?.id ?? null; })
            .catch(() => {});
    }, []);

    // 🔥 Forceful State Reset + Vonage SDK / Backend Leg Termination
    const cleanUpCallState = async (reason = "Unknown", options = {}) => {
        const { skipBackendHangup = false } = options;

        if (isCleaningUpRef.current) {
            console.log(`[Call Cleanup Skipped - Already Running] -> Reason: ${reason}`);
            return;
        }

        isCleaningUpRef.current = true;
        clearIncomingTimer();
        console.log(`[Call Cleanup Triggered] -> Reason: ${reason} | skipBackendHangup: ${skipBackendHangup}`);

        const call = activeCallRef.current;
        const callUuid = call?.id || call?.call_uuid || null;
        const conversationUuid =
            call?.conversation?.id ||
            activeConversationUuidRef.current ||
            call?.conversation_uuid ||
            null;
        const wasOutboundCallActive = isOutboundCallActiveRef.current;
        const phone = phoneNumberRef.current || callState.phoneNumber || null;

        activeCallRef.current = null;
        activeConversationUuidRef.current = null;
        isOutboundCallActiveRef.current = false;
        phoneNumberRef.current = null;

        if (remoteAudioRef.current) {
            try {
                remoteAudioRef.current.pause();
                remoteAudioRef.current.srcObject = null;
            } catch (e) {
                console.warn("Audio element cleanup warning:", e);
            }
        }

        if (isMountedRef.current) {
            setShowCallWidget(false);
            setCallState({
                status: 'idle',
                phoneNumber: null,
                clientName: null,
                isMuted: false
            });
        }

        const terminationTasks = [];

        if (call) {
            terminationTasks.push(
                (async () => {
                    try {
                        if (!wasOutboundCallActive && typeof call.reject === 'function') {
                            await call.reject();
                        }
                        if (typeof call.hangUp === 'function') {
                            await call.hangUp();
                        } else if (typeof call.hangup === 'function') {
                            await call.hangup();
                        }
                    } catch (err) {
                        console.warn("Vonage SDK hangup/reject failed:", err);
                    }
                })()
            );
        }

        if (!skipBackendHangup && (callUuid || conversationUuid || phone)) {
            terminationTasks.push(
                api.post('/communications/call-end', {
                    phone,
                    call_uuid: callUuid,
                    conversation_uuid: conversationUuid,
                    was_outbound: wasOutboundCallActive
                }).catch(err => {
                    console.warn("Backend Vonage leg termination request failed:", err);
                })
            );
        }

        try {
            await Promise.allSettled(terminationTasks);
            setTimeout(() => fetchMissedCalls(), 1500);
        } finally {
            isCleaningUpRef.current = false;
        }
    };

    const attachAudioStream = (call) => {
        if (!call) return;
        try {
            const stream = call.htmlAudio?.srcObject || call.stream;
            if (stream && remoteAudioRef.current) {
                remoteAudioRef.current.srcObject = stream;
            } else if (typeof call.setAudioElement === 'function' && remoteAudioRef.current) {
                call.setAudioElement(remoteAudioRef.current);
            }
        } catch (err) {
            console.error("Audio stream attach error:", err);
        }
    };

    const classifyStatus = (rawStatus) => {
        const s = (rawStatus || '').toLowerCase().trim();

        const ringingSet = ['ringing', 'ring'];
        const activeSet = ['answered', 'connected', 'active', 'joined'];
        const terminalSet = [
            'busy', 'remote_busy', 'completed', 'cancelled', 'canceled',
            'failed', 'rejected', 'timeout', 'no-answer', 'no_answer',
            'unanswered', 'hangup', 'hung-up', 'hung_up', 'declined',
            'left', 'expired'
        ];

        if (terminalSet.includes(s)) return 'terminal';
        if (activeSet.includes(s)) return 'active';
        if (ringingSet.includes(s)) return 'ringing';
        return 'unknown';
    };

    // PUSHER REALTIME LISTENERS
    useEffect(() => {
        isMountedRef.current = true;

        const audioEl = document.createElement('audio');
        audioEl.autoplay = true;
        remoteAudioRef.current = audioEl;
        document.body.appendChild(audioEl);

        try {
            const pusherKey = '355c9972a93b7b6dc813';
            const pusherCluster = 'ap2';

            if (!echoInstanceRef.current) {
                echoInstanceRef.current = new Echo({
                    broadcaster: 'pusher',
                    key: pusherKey,
                    cluster: pusherCluster,
                    forceTLS: true,
                    disableStats: true
                });
            }

            const channel = echoInstanceRef.current.channel('vonage-calls');

            const handleCallStatusUpdate = (payload) => {
                if (!isMountedRef.current) return;

                const rawStatus = (payload?.status || '').toLowerCase().trim();
                const direction = (payload?.direction || '').toLowerCase().trim();

                console.log(`[Pusher Broadcast Captured] Status: "${rawStatus}" | Direction: "${direction}"`, payload);

                const bucket = classifyStatus(rawStatus);

                if (bucket === 'terminal') {
                    cleanUpCallState(`Pusher status: ${rawStatus} (${direction || 'unknown'})`, {
                        skipBackendHangup: true
                    });
                    return;
                }

                if (direction && direction !== 'outbound') {
                    return;
                }

                if (bucket === 'ringing') {
                    setCallState(prev => (prev.status === 'idle' ? prev : { ...prev, status: 'ringing' }));
                } else if (bucket === 'active') {
                    setCallState(prev => (prev.status === 'idle' ? prev : { ...prev, status: 'active' }));
                }
            };

            channel.listen('.CallStatusUpdated', handleCallStatusUpdate);
            channel.listen('CallStatusUpdated', handleCallStatusUpdate);

        } catch (error) {
            console.error("Echo Setup Error:", error);
        }

        return () => {
            isMountedRef.current = false;
            clearIncomingTimer();
            if (audioEl) audioEl.remove();
            if (echoInstanceRef.current) {
                echoInstanceRef.current.leaveChannel('vonage-calls');
            }
        };
    }, []);

    const bindDirectCallEvents = (call) => {
        if (!call || typeof call.on !== 'function') return;

        try {
            call.on('member:media', () => attachAudioStream(call));

            call.on('member:updated', (member) => {
                const state = (member?.state || member?.status || '').toLowerCase();
                console.log(`[SDK member:updated] state: ${state}`);
                const bucket = classifyStatus(state);
                if (bucket === 'active') {
                    clearIncomingTimer();
                    attachAudioStream(call);
                    setCallState(prev => ({ ...prev, status: 'active' }));
                } else if (bucket === 'ringing') {
                    setCallState(prev => ({ ...prev, status: 'ringing' }));
                } else if (bucket === 'terminal') {
                    cleanUpCallState(`SDK member state: ${state}`, {
                        skipBackendHangup: !isOutboundCallActiveRef.current
                    });
                }
            });

            call.on('leg:status:update', (leg) => {
                const status = (leg?.status || leg?.state || '').toLowerCase();
                console.log(`[SDK leg:status] status: ${status}`);
                const bucket = classifyStatus(status);
                if (bucket === 'ringing') {
                    setCallState(prev => ({ ...prev, status: 'ringing' }));
                } else if (bucket === 'active') {
                    clearIncomingTimer();
                    attachAudioStream(call);
                    setCallState(prev => ({ ...prev, status: 'active' }));
                } else if (bucket === 'terminal') {
                    cleanUpCallState(`SDK leg status: ${status}`, {
                        skipBackendHangup: !isOutboundCallActiveRef.current
                    });
                }
            });

            call.on('rtc:hangup', () => cleanUpCallState('rtc:hangup', {
                skipBackendHangup: !isOutboundCallActiveRef.current
            }));
            call.on('member:left', () => cleanUpCallState('member:left', {
                skipBackendHangup: !isOutboundCallActiveRef.current
            }));
            call.on('call:ended', () => cleanUpCallState('call:ended', {
                skipBackendHangup: !isOutboundCallActiveRef.current
            }));

        } catch (e) {
            console.error("Failed to bind call events:", e);
        }
    };

    // VONAGE CLIENT INITIALIZATION
    useEffect(() => {
        const initVonageClient = async () => {
            try {
                const response = await api.get('/communications/voice-token');
                if (!response.data?.token || !isMountedRef.current) return;

                const nexmo = new NexmoClient({ debug: false });
                nexmoClientRef.current = nexmo;

                const clientApp = await nexmo.createSession(response.data.token);
                voiceAppRef.current = clientApp;

                const handleIncomingCall = (member, call) => {
                    if (isOutboundCallActiveRef.current) {
                        console.log("[Vonage SDK] Ignored inbound leg (Outbound is active)");
                        return;
                    }

                    const callObj = call || member;
                    activeCallRef.current = callObj;
                    if (callObj?.conversation?.id || callObj?.conversation_uuid) {
                        activeConversationUuidRef.current = callObj.conversation?.id || callObj.conversation_uuid;
                    }

                    const rawFrom = callObj?.from || callObj?.user?.name;
                    const parsedNumber = safeString(rawFrom, 'Incoming Call');
                    phoneNumberRef.current = parsedNumber;

                    setCallState({
                        status: 'incoming',
                        phoneNumber: parsedNumber,
                        clientName: parsedNumber,
                        isMuted: false
                    });
                    setShowCallWidget(true);
                    bindDirectCallEvents(callObj);

                    // 21s baad agar call uthai nahi gayi to sirf portal UI reset ho (backend par 20s ringTimeout ke baad voicemail start ho chuka hoga)
                    clearIncomingTimer();
                    incomingTimeoutRef.current = setTimeout(() => {
                        cleanUpCallState("20s incoming ring timeout -> transferred to voicemail", {
                            skipBackendHangup: true
                        });
                    }, 21000);

                    api.get('/communications/lookup-caller', { params: { phone: parsedNumber } })
                        .then(res => {
                            if (res.data?.client_name && isMountedRef.current) {
                                setCallState(prev => prev.status === 'idle' ? prev : { ...prev, clientName: res.data.client_name });
                            }
                        })
                        .catch(() => {});
                };

                clientApp.on("member:call", handleIncomingCall);
                clientApp.on("call:incoming", handleIncomingCall);

            } catch (error) {
                console.error("Vonage WebRTC Init Failed:", error);
            }
        };

        initVonageClient();
    }, []);

    // Outbound Call Execution
    const makeCall = async (phoneNumber, clientName) => {
        if (!voiceAppRef.current || !phoneNumber) return;

        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err) {
            alert("Microphone permission required!");
            return;
        }

        const formattedNumber = safeString(phoneNumber).replace(/\D/g, '');
        const targetDisplay = safeString(clientName || phoneNumber, 'Customer');

        isOutboundCallActiveRef.current = true;
        phoneNumberRef.current = formattedNumber;

        setCallState({
            status: 'calling',
            phoneNumber: formattedNumber,
            clientName: targetDisplay,
            isMuted: false
        });
        setShowCallWidget(true);

        try {
            const call = await voiceAppRef.current.callServer(formattedNumber, 'phone', {
                number: formattedNumber,
                user_id: currentUserIdRef.current,
            });

            activeCallRef.current = call;
            if (call?.conversation?.id) {
                activeConversationUuidRef.current = call.conversation.id;
            }
            bindDirectCallEvents(call);

        } catch (error) {
            console.error("Call Server error:", error);
            cleanUpCallState("Server call fail");
        }
    };

    const answerCall = () => {
        if (activeCallRef.current && callState.status === 'incoming') {
            clearIncomingTimer();
            activeCallRef.current.answer()
                .then(() => {
                    attachAudioStream(activeCallRef.current);
                    setCallState(prev => ({ ...prev, status: 'active' }));
                })
                .catch((err) => {
                    console.error("Answer Call error:", err);
                    cleanUpCallState("Answer exception");
                });
        }
    };

    const endCall = () => {
        console.log("[User Clicked End Call]");
        cleanUpCallState("User clicked end call button", {
            skipBackendHangup: false
        });
    };

    const dropVoicemail = async (customMessage = null) => {
        const callUuid = activeCallRef.current?.id || activeConversationUuidRef.current;
        if (!callUuid) return;
        try {
            await api.post('/communications/drop-voicemail', {
                call_uuid: callUuid,
                message: customMessage
            });
            setTimeout(() => endCall(), 1500);
        } catch (err) {
            console.error('Voicemail drop failed:', err);
        }
    };

    const toggleMute = () => {
        if (activeCallRef.current && callState.status === 'active') {
            try {
                if (callState.isMuted) activeCallRef.current.unmute();
                else activeCallRef.current.mute();
                setCallState(prev => ({ ...prev, isMuted: !prev.isMuted }));
            } catch (e) {
                console.error('Mute error:', e);
            }
        }
    };

    return (
        <CallContext.Provider value={{
            callState,
            showCallWidget,
            setShowCallWidget,
            makeCall,
            answerCall,
            endCall,
            toggleMute,
            missedCalls,
            unreadMissedCount,
            fetchMissedCalls,
            markMissedCallsSeen,
            dropVoicemail
        }}>
            {children}
        </CallContext.Provider>
    );
};

export const useCall = () => useContext(CallContext);