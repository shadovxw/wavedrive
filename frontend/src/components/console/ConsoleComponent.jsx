import React, { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { Camera, Car, Play, Square, Radio, Loader2 } from "lucide-react";
import TerminalComponent from "./TerminalComponent";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const STATUS = {
  connected: { label: "Online", dot: "bg-emerald-500", text: "text-emerald-500" },
  registered: { label: "Pi registered", dot: "bg-accent", text: "text-accent" },
  disconnected: { label: "Offline", dot: "bg-red-500", text: "text-red-500" },
};

// A camera panel: label bar on top, black video area below
function FeedPanel({ icon: Icon, title, badge, children }) {
  return (
    <section className="overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface">
      <header className="flex h-11 items-center justify-between border-b border-line px-4">
        <h2 className="flex items-center gap-2 text-sm text-fg">
          <Icon size={15} strokeWidth={1.75} className="text-muted" />
          {title}
        </h2>
        {badge}
      </header>
      <div className="relative aspect-[4/3] bg-black">{children}</div>
    </section>
  );
}

function ConsoleComponent() {
  const [status, setStatus] = useState("disconnected");
  const [ip, setIp] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [command, setCommand] = useState("IDLE");
  const [rpiFrame, setRpiFrame] = useState(null);
  const [camError, setCamError] = useState("");
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const socketRef = useRef(null);
  const sendIntervalRef = useRef(null);
  const tempCanvasRef = useRef(null);

  // --- Socket ---
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, { transports: ["websocket"], reconnectionAttempts: 5 });
    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("[System] Connected to control relay.");
      // Status becomes 'connected' only once the polling loop confirms the Python service is healthy.
    });

    socket.on("disconnect", () => {
      setStatus("disconnected");
      setStreaming(false);
      stopLocalStream();
    });

    socket.on("ip_registered", () => setStatus("registered"));

    socket.on("webcam_result", (data) => {
      if (!data?.frame) return;
      const img = new Image();
      img.src = data.frame;
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      if (data.command) setCommand(data.command.toUpperCase());
    });

    socket.on("rpi_result", (data) => {
      if (data?.rpi_frame) setRpiFrame(data.rpi_frame);
    });

    return () => {
      socket.disconnect();
      stopLocalStream();
    };
  }, []);

  // --- Python service status polling ---
  useEffect(() => {
    const checkServiceStatus = async () => {
      try {
        // Socket down means offline; socket up still needs the Python service to be up.
        if (!socketRef.current?.connected) {
          setStatus("disconnected");
          return;
        }
        const res = await fetch(`${SOCKET_URL}/api/console/status?_t=${Date.now()}`);
        const data = await res.json();
        setStatus(data.connected ? "connected" : "disconnected");
      } catch {
        setStatus("disconnected");
      }
    };

    const interval = setInterval(checkServiceStatus, 2000);
    checkServiceStatus();
    return () => clearInterval(interval);
  }, []);

  const stopLocalStream = useCallback(() => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    if (sendIntervalRef.current) {
      clearInterval(sendIntervalRef.current);
      sendIntervalRef.current = null;
    }
  }, []);

  const startWebcam = async () => {
    if (status === "disconnected") return;
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 15 } },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(console.error);
      }

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = 640;
      tempCanvas.height = 480;
      tempCanvasRef.current = tempCanvas;
      const ctx = tempCanvas.getContext("2d");

      socketRef.current.emit("start_transmission");

      sendIntervalRef.current = setInterval(() => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        ctx.drawImage(videoRef.current, 0, 0, 320, 240);
        const dataUrl = tempCanvas.toDataURL("image/jpeg", 0.6);
        socketRef.current.emit("frame", { frame: dataUrl });
      }, 100);

      setStreaming(true);
    } catch (err) {
      console.error("Webcam Error:", err);
      setCamError("Couldn't access your webcam. Check the browser's camera permission.");
    }
  };

  const stopWebcam = () => {
    if (socketRef.current) socketRef.current.emit("stop_transmission");
    stopLocalStream();
    setStreaming(false);
    setCommand("IDLE");
  };

  const manuallyRegisterIP = (e) => {
    e.preventDefault();
    if (ip && socketRef.current) {
      socketRef.current.emit("register_ip", { ip });
      setStatus("registered");
    }
  };

  const s = STATUS[status] || STATUS.disconnected;
  const offline = status === "disconnected";

  return (
    <main className="min-h-screen px-5 pt-24 pb-10 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-subtle">Console</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg">Live console.</h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-xs">
          <span className="relative flex h-2 w-2">
            {!offline && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${s.dot}`} />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${s.dot}`} />
          </span>
          <span className="text-muted">system</span>
          <span className={s.text}>{s.label}</span>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-12">
        {/* Feeds + terminal */}
        <div className="space-y-6 xl:col-span-8">
          <div className="grid gap-6 md:grid-cols-2">
            <FeedPanel
              icon={Camera}
              title="Gesture input"
              badge={
                streaming && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-red-500">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                    live
                  </span>
                )
              }
            >
              {!streaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-500">
                  <Camera size={22} strokeWidth={1.5} />
                  <span className="font-mono text-xs">camera off</span>
                </div>
              )}
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-contain" />
              <canvas ref={canvasRef} className="hidden" />
            </FeedPanel>

            <FeedPanel
              icon={Car}
              title="Car vision"
              badge={
                rpiFrame && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-500">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    receiving
                  </span>
                )
              }
            >
              {rpiFrame ? (
                <img src={rpiFrame} alt="Car camera feed" className="h-full w-full object-contain" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-neutral-500">
                  <Radio size={22} strokeWidth={1.5} className="animate-pulse" />
                  <span className="font-mono text-xs">waiting for the car's camera</span>
                </div>
              )}
            </FeedPanel>
          </div>

          <div className="h-[380px] overflow-hidden rounded-[var(--radius-ui)] border border-line">
            <TerminalComponent socket={socketRef.current} status={status} />
          </div>
        </div>

        {/* Controls */}
        <aside className="space-y-6 xl:sticky xl:top-24 xl:col-span-4">
          <section className="rounded-[var(--radius-ui)] border border-line bg-surface p-6">
            <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">Current gesture</h2>
            <div className="mt-4 flex h-28 items-center justify-center rounded-[var(--radius-ui)] border border-line bg-page">
              <span
                key={command}
                className={`font-mono text-3xl font-medium tracking-wider ${command === "IDLE" ? "text-subtle" : "text-accent"}`}
              >
                {command}
              </span>
            </div>

            <div className="mt-6">
              {streaming ? (
                <button
                  onClick={stopWebcam}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] border border-red-500/40 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
                >
                  <Square size={14} fill="currentColor" />
                  Stop driving
                </button>
              ) : (
                <button
                  onClick={startWebcam}
                  disabled={offline}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert text-sm font-medium text-on-invert transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play size={14} fill="currentColor" />
                  Start driving
                </button>
              )}
              {offline && !streaming && (
                <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <Loader2 size={12} className="animate-spin" />
                  Waiting for the gesture service to come online.
                </p>
              )}
              {camError && <p className="mt-3 text-xs text-red-500">{camError}</p>}
            </div>
          </section>

          {status === "connected" && (
            <section className="rounded-[var(--radius-ui)] border border-line bg-surface p-6">
              <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">Raspberry Pi address</h2>
              <p className="mt-2 text-sm text-muted">Set the car's IP if it didn't register on its own.</p>
              <form onSubmit={manuallyRegisterIP} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={ip}
                  onChange={(e) => setIp(e.target.value)}
                  placeholder="192.168.1.20"
                  className="h-10 min-w-0 flex-1 rounded-[var(--radius-ui)] border border-line bg-page px-3 font-mono text-sm text-fg placeholder:text-subtle focus:border-line-strong focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 rounded-[var(--radius-ui)] border border-line px-4 text-sm text-fg transition-colors hover:border-line-strong hover:bg-raised"
                >
                  Set
                </button>
              </form>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}

export default ConsoleComponent;
