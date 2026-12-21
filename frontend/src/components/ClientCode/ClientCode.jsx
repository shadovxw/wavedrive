import React, { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import GestureMapping from './GestureMapping';

const MAX_LOGS = 100;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const formatTimestamp = (date = new Date()) =>
    date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

const LOG_DOT = {
    info: 'bg-subtle',
    success: 'bg-emerald-500',
    error: 'bg-red-500',
};

const ConnectionStatus = ({ isConnected }) => (
    <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-xs">
        <span className="relative flex h-2 w-2">
            {isConnected && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
        </span>
        <span className="text-muted">stream</span>
        <span className={isConnected ? 'text-emerald-500' : 'text-red-500'}>{isConnected ? 'Connected' : 'Disconnected'}</span>
    </div>
);

function ClientCode() {
    const [logs, setLogs] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [currentGesture, setCurrentGesture] = useState('NONE');

    const socketRef = useRef(null);
    const logsBoxRef = useRef(null);

    const addLog = useCallback((message, type = 'info') => {
        setLogs(prev => [...prev, { time: formatTimestamp(), message, type }].slice(-MAX_LOGS));
    }, []);

    const initializeSocket = useCallback(() => {
        if (socketRef.current) socketRef.current.disconnect();

        const socket = io(API_BASE_URL, {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        socket.on('connect', () => {
            setIsConnected(true);
            addLog('Connected to real-time stream', 'success');
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            addLog('Disconnected from real-time stream', 'error');
        });

        socket.on('connect_error', (error) => {
            setIsConnected(false);
            addLog(`Connection error: ${error.message}`, 'error');
        });

        socket.on('webcam_result', (data) => {
            if (data.gesture) setCurrentGesture(data.gesture);
            if (data.log) addLog(data.log);
        });

        socketRef.current = socket;
    }, [addLog]);

    useEffect(() => {
        initializeSocket();
        return () => socketRef.current?.disconnect();
    }, [initializeSocket]);

    // Keep the log panel scrolled to the newest line (scrolls the panel only, not the page)
    useEffect(() => {
        const box = logsBoxRef.current;
        if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }, [logs]);

    const handleClearLogs = useCallback(() => {
        setLogs([]);
        addLog('Logs cleared');
    }, [addLog]);

    return (
        <main className="min-h-screen px-5 pt-24 pb-10 sm:px-8">
            {/* Header */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-subtle">Codebase</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg">Gesture mapping.</h1>
                    <p className="mt-2 max-w-xl text-sm text-muted">
                        How each hand gesture is detected, and the command it sends to the car.
                    </p>
                </div>
                <ConnectionStatus isConnected={isConnected} />
            </div>

            <div className="mt-8 grid items-start gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <GestureMapping currentGesture={currentGesture} />
                </div>

                {/* Real-time logs */}
                <aside className="flex h-[560px] flex-col overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface xl:sticky xl:top-24 xl:col-span-4">
                    <header className="flex h-11 shrink-0 items-center justify-between border-b border-line px-4">
                        <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">Live logs</h2>
                        <button
                            onClick={handleClearLogs}
                            aria-label="Clear logs"
                            className="h-7 rounded-[var(--radius-ui)] px-2 text-xs text-muted transition-colors hover:bg-raised hover:text-fg"
                        >
                            Clear
                        </button>
                    </header>
                    <div ref={logsBoxRef} className="flex-grow overflow-y-auto p-2 font-mono text-xs [scrollbar-width:thin]">
                        {logs.length === 0 ? (
                            <p className="px-2 py-1.5 text-subtle">Waiting for logs…</p>
                        ) : (
                            logs.map((log, i) => (
                                <div key={i} className="flex items-start gap-2.5 rounded px-2 py-1.5 transition-colors hover:bg-raised">
                                    <span className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${LOG_DOT[log.type] || LOG_DOT.info}`} />
                                    <span className="shrink-0 text-subtle">{log.time}</span>
                                    <span className={`break-words ${log.type === 'error' ? 'text-red-500' : 'text-muted'}`}>{log.message}</span>
                                </div>
                            ))
                        )}
                    </div>
                </aside>
            </div>
        </main>
    );
}

export default ClientCode;
