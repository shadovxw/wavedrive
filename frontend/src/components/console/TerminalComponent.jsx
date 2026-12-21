import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { Server, User, KeyRound, Plug, Power, TerminalSquare } from 'lucide-react';
import 'xterm/css/xterm.css';

// The terminal stays dark in both site themes
const TERM_BG = '#0a0a0a';

const TerminalComponent = ({ socket }) => {
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const fitAddonRef = useRef(null);
    const isConnectedRef = useRef(false);

    const [host, setHost] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState('');

    // --- Terminal Initialization ---
    useEffect(() => {
        if (!terminalRef.current) return;

        // Dark theme matching the UI
        const term = new Terminal({
            cursorBlink: true,
            fontFamily: '"JetBrains Mono Variable", "JetBrains Mono", "Cascadia Code", monospace',
            fontSize: 12,
            lineHeight: 1.3,
            theme: {
                background: TERM_BG,
                foreground: '#e5e5e5',
                cursor: '#22d3ee',
                selectionBackground: 'rgba(34, 211, 238, 0.3)',
                black: TERM_BG,
                red: '#ef4444',
                green: '#22c55e',
                yellow: '#eab308',
                blue: '#3b82f6',
                magenta: '#d946ef',
                cyan: '#06b6d4',
                white: '#f8fafc',
                brightBlack: '#525252',
                brightRed: '#f87171',
                brightGreen: '#4ade80',
                brightYellow: '#facc15',
                brightBlue: '#60a5fa',
                brightMagenta: '#e879f9',
                brightCyan: '#22d3ee',
                brightWhite: '#ffffff',
            },
            rows: 24,
            cols: 80,
            allowTransparency: true,
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        term.open(terminalRef.current);

        // Slight delay to ensure DOM is ready for sizing
        setTimeout(() => {
            fitAddon.fit();
        }, 100);

        xtermRef.current = term;
        fitAddonRef.current = fitAddon;

        // Send keystrokes to backend using ref to avoid stale closure
        term.onData((data) => {
            // Only send if we are actively connected via SSH
            if (socket && isConnectedRef.current) {
                socket.emit('ssh_data', data);
            }
        });

        // Handle Resize
        const handleResize = () => {
            fitAddon.fit();
            if (socket && isConnectedRef.current) {
                const { cols, rows } = term;
                socket.emit('ssh_resize', { cols, rows });
            }
        };

        window.addEventListener('resize', handleResize);

        // ResizeObserver for container changes (better than just window resize)
        const resizeObserver = new ResizeObserver(() => {
            fitAddon.fit();
        });
        resizeObserver.observe(terminalRef.current);

        return () => {
            term.dispose();
            window.removeEventListener('resize', handleResize);
            resizeObserver.disconnect();
        };
    }, [socket]); // Re-run if socket changes

    // Sync the ref whenever isConnected state changes
    useEffect(() => {
        isConnectedRef.current = isConnected;
    }, [isConnected]);

    // Apply the fix to the onData handler in the first effect:
    // Change: if (socket && xtermRef.current.isConnected) ... 


    // --- Socket Event Handlers ---
    useEffect(() => {
        if (!socket) return;

        const handleSSHData = (data) => {
            xtermRef.current?.write(data);
        };

        const handleSSHReady = () => {
            setIsConnected(true);
            setError('');
            xtermRef.current?.writeln('\r\n\x1b[1;32m[SYSTEM] Secure Connection Established.\x1b[0m\r\n');
            xtermRef.current?.focus();
            fitAddonRef.current?.fit();

            // Sync size
            const { cols, rows } = xtermRef.current;
            socket.emit('ssh_resize', { cols, rows });
        };

        const handleSSHClose = () => {
            setIsConnected(false);
            xtermRef.current?.writeln('\r\n\x1b[1;31m[SYSTEM] Connection Terminated.\x1b[0m\r\n');
        };

        const handleSSHError = (err) => {
            setError(err.message || 'Connection Error');
            xtermRef.current?.writeln(`\r\n\x1b[1;31m[ERROR] ${err.message || 'Unknown'}\x1b[0m\r\n`);
            setIsConnected(false);
        };

        socket.on('ssh_data', handleSSHData);
        socket.on('ssh_ready', handleSSHReady);
        socket.on('ssh_close', handleSSHClose);
        socket.on('ssh_error', handleSSHError);

        return () => {
            socket.off('ssh_data', handleSSHData);
            socket.off('ssh_ready', handleSSHReady);
            socket.off('ssh_close', handleSSHClose);
            socket.off('ssh_error', handleSSHError);
        };
    }, [socket]);


    const handleConnect = () => {
        if (!socket) {
            setError('The console is offline.');
            return;
        }
        if (!host || !username || !password) {
            setError('Enter the host, user and password.');
            return;
        }
        setError('');
        xtermRef.current?.reset();
        xtermRef.current?.writeln(`\x1b[34m[SYSTEM] Initiating Handshake with ${username}@${host}...\x1b[0m`);

        socket.emit('ssh_connect', { host, username, password });
    };

    const handleDisconnect = () => {
        socket?.emit('ssh_disconnect');
        setIsConnected(false);
    };

    const field =
        'h-8 w-full rounded-md border border-white/10 bg-white/[0.04] pl-8 pr-2 text-xs text-neutral-100 placeholder:text-neutral-500 transition-colors focus:border-white/25 focus:outline-none';
    const fieldIcon = 'pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500';

    return (
        <div className="relative flex h-full w-full flex-col overflow-hidden font-mono text-sm" style={{ background: TERM_BG }}>

            {/* Connection bar */}
            <div className="z-10 flex flex-col items-start justify-between gap-3 border-b border-white/10 px-3 py-2.5 xl:flex-row xl:items-center">
                <div className="flex items-center gap-2 text-xs">
                    <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'animate-pulse bg-emerald-400' : 'bg-neutral-600'}`} />
                    <span className="text-neutral-400">ssh</span>
                    <span className={isConnected ? 'text-emerald-400' : 'text-neutral-500'}>
                        {isConnected ? `${username}@${host}` : 'not connected'}
                    </span>
                </div>

                {!isConnected ? (
                    <form
                        onSubmit={(e) => { e.preventDefault(); handleConnect(); }}
                        className="flex w-full flex-wrap items-center gap-2 xl:w-auto"
                    >
                        <label className="relative flex-grow xl:w-36 xl:flex-grow-0">
                            <Server size={13} className={fieldIcon} />
                            <input className={field} placeholder="Host IP" aria-label="Host IP" value={host} onChange={e => setHost(e.target.value)} />
                        </label>
                        <label className="relative flex-grow xl:w-28 xl:flex-grow-0">
                            <User size={13} className={fieldIcon} />
                            <input className={field} placeholder="User" aria-label="User" value={username} onChange={e => setUsername(e.target.value)} />
                        </label>
                        <label className="relative flex-grow xl:w-28 xl:flex-grow-0">
                            <KeyRound size={13} className={fieldIcon} />
                            <input type="password" className={field} placeholder="Password" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} />
                        </label>
                        <button
                            type="submit"
                            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md bg-neutral-100 px-3 text-xs font-medium text-neutral-900 transition-opacity hover:opacity-90"
                        >
                            <Plug size={13} /> Connect
                        </button>
                    </form>
                ) : (
                    <button
                        onClick={handleDisconnect}
                        className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md border border-red-500/30 px-3 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                    >
                        <Power size={13} /> Disconnect
                    </button>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="z-10 border-b border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-400">
                    {error}
                </div>
            )}

            {/* Terminal output */}
            <div className="relative flex-grow p-2">
                <div className="absolute inset-2" ref={terminalRef} />
                {!isConnected && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-600">
                        <TerminalSquare size={22} strokeWidth={1.5} />
                        <span className="text-xs">Connect to the Pi to open a shell</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TerminalComponent;
