import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowRight, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// PALM_OPEN -> Palm open
const humanize = (key) => key.charAt(0) + key.slice(1).toLowerCase().replace(/_/g, ' ');

const SectionTitle = ({ children, action }) => (
    <div className="flex items-center justify-between">
        <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">{children}</h2>
        {action}
    </div>
);

const GestureRow = ({ gesture, command, description, isActive }) => (
    <li className={`relative flex items-center gap-4 px-5 py-4 transition-colors ${isActive ? 'bg-raised' : ''}`}>
        {isActive && <span className="absolute inset-y-0 left-0 w-0.5 bg-accent" aria-hidden />}

        <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
                <h3 className={`font-medium ${isActive ? 'text-accent' : 'text-fg'}`}>{humanize(gesture)}</h3>
                {isActive && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                        detected
                    </span>
                )}
            </div>
            <p className="mt-0.5 text-sm text-muted">
                {description || <span className="text-subtle">No description yet.</span>}
            </p>
        </div>

        <ArrowRight size={15} className="shrink-0 text-subtle" />

        <code
            className={`w-20 shrink-0 rounded-[var(--radius-ui)] border px-2 py-1 text-center font-mono text-xs ${
                isActive ? 'border-accent/40 text-accent' : 'border-line text-fg'
            }`}
        >
            {command}
        </code>
    </li>
);

const HandLandmarks = ({ landmarks }) => (
    <section>
        <SectionTitle>Hand landmarks used</SectionTitle>
        {/* 1px gaps over a line-coloured background draw the hairlines between cells */}
        <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-ui)] border border-line bg-line sm:grid-cols-3">
            {Object.entries(landmarks).map(([finger, indices]) => (
                <div key={finger} className="bg-surface p-4">
                    <div className="text-sm capitalize text-fg">{finger}</div>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {indices.map(idx => (
                            <span key={idx} className="rounded border border-line bg-page px-1.5 py-0.5 font-mono text-[11px] text-muted">
                                {idx}
                            </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <p className="mt-3 text-xs text-subtle">Point numbers follow MediaPipe's 21-point hand model.</p>
    </section>
);

function GestureMapping({ currentGesture }) {
    const [mappingData, setMappingData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchMapping = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/console/mapping`);
            setMappingData(response.data);
        } catch (err) {
            setError(err.response?.data?.error || err.message);
            console.error('Error fetching mapping:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMapping();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted">
                <Loader2 size={16} className="animate-spin" />
                Loading gesture mapping…
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center rounded-[var(--radius-ui)] border border-line bg-surface px-6 py-14 text-center">
                <AlertTriangle size={20} strokeWidth={1.5} className="text-red-500" />
                <p className="mt-4 text-fg">Couldn't load the gesture mapping</p>
                <p className="mt-1 font-mono text-xs text-muted">{error}</p>
                <button
                    onClick={fetchMapping}
                    className="mt-6 inline-flex h-9 items-center gap-2 rounded-[var(--radius-ui)] border border-line px-4 text-sm text-fg transition-colors hover:border-line-strong hover:bg-raised"
                >
                    <RefreshCw size={14} />
                    Retry
                </button>
            </div>
        );
    }

    const { gesture_commands, detection_logic, landmarks_used } = mappingData || {};

    return (
        <div className="space-y-10">
            <section>
                <SectionTitle
                    action={
                        <button
                            onClick={fetchMapping}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-ui)] px-2.5 text-xs text-muted transition-colors hover:bg-raised hover:text-fg"
                        >
                            <RefreshCw size={13} />
                            Refresh
                        </button>
                    }
                >
                    Gesture → command
                </SectionTitle>

                <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface">
                    {gesture_commands && Object.entries(gesture_commands).map(([gesture, command]) => (
                        <GestureRow
                            key={gesture}
                            gesture={gesture}
                            command={command}
                            description={detection_logic?.[gesture]}
                            isActive={currentGesture === gesture}
                        />
                    ))}
                </ul>
            </section>

            {landmarks_used && <HandLandmarks landmarks={landmarks_used} />}
        </div>
    );
}

export default GestureMapping;
