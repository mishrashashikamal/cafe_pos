"use client";

/**
 * QzProvider.jsx
 * - A robust React Context provider for QZ Tray integration.
 * - All fetch requests include credentials so cookies / session auth are sent.
 * - Supports autoConnect option (attempt connect automatically).
 * - Exposes connectQz, disconnectQz, doPrint, printers, selectedPrinter, setDefaultPrinter, logs.
 *
 * Important:
 * - Ensure QZ Tray desktop app is installed on client machine.
 * - For silent auto-connections without popup: the QZ-trusted certificate must be installed / accepted on that machine.
 */

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

const QzContext = createContext(null);
const LOCAL_KEY = "qz_default_printer_v1";

// ---------- Utilities ----------
function uint8ToBase64(u8) {
    const chunkSize = 0x8000;
    let binary = "";
    for (let i = 0; i < u8.length; i += chunkSize) {
        binary += String.fromCharCode.apply(null, u8.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

function toBase64Safe(toSign) {
    // conservative handling for multiple shapes from QZ
    if (toSign === null || toSign === undefined) return "";
    if (typeof toSign === "string") {
        const cleaned = toSign.replace(/\s+/g, "");
        if (/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) return cleaned; // already base64-like
        // treat as binary string
        const u8 = new Uint8Array(toSign.length);
        for (let i = 0; i < toSign.length; i++) u8[i] = toSign.charCodeAt(i) & 0xff;
        return uint8ToBase64(u8);
    }
    if (toSign instanceof ArrayBuffer) return uint8ToBase64(new Uint8Array(toSign));
    if (toSign instanceof Uint8Array) return uint8ToBase64(toSign);
    // fallback stringify
    return btoa(String(toSign));
}

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

// ---------- Provider ----------
export function QzProvider({ children, autoConnect = true, autoConnectDelay = 500 }) {
    const [mounted, setMounted] = useState(false);
    const [qzLoaded, setQzLoaded] = useState(false);
    const [connected, setConnected] = useState(false);
    const [printers, setPrinters] = useState([]);
    const [selectedPrinter, setSelectedPrinter] = useState("");
    const [log, setLog] = useState([]);

    const websocketActiveRef = useRef(false);
    const reconnectAttemptsRef = useRef(0);
    const isConnectingRef = useRef(false);

    useEffect(() => setMounted(true), []);

    function appendLog(message) {
        const ts = new Date().toLocaleTimeString();
        setLog((prev) => [`[${ts}] ${String(message)}`, ...prev].slice(0, 200));
        // also print to console for easier debugging
        console.log("[QZ]", message);
    }

    // ---------- Load qz-tray script once ----------
    useEffect(() => {
        if (!mounted) return;
        if (typeof window === "undefined") return;
        if (window.qz) {
            setQzLoaded(true);
            appendLog("qz already available on window");
            return;
        }

        const SRC = "https://cdn.jsdelivr.net/npm/qz-tray/qz-tray.js";
        if (document.querySelector(`script[src="${SRC}"]`)) {
            appendLog("qz script already injected in document");
            return;
        }

        const s = document.createElement("script");
        s.src = SRC;
        s.async = true;
        s.onload = () => {
            setQzLoaded(true);
            appendLog("qz-tray script loaded");
        };
        s.onerror = (err) => {
            appendLog("Failed to load qz-tray script: " + err);
        };
        document.head.appendChild(s);
        // keep script loaded across client lifecycle; do not remove on unmount
    }, [mounted]);

    // ---------- Persist / restore selected printer ----------
    useEffect(() => {
        if (!mounted) return;
        try {
            const saved = localStorage.getItem(LOCAL_KEY);
            if (saved) setSelectedPrinter(saved);
        } catch (e) {
            // ignore localStorage errors on some browsers
        }
    }, [mounted]);

    const setDefaultPrinter = useCallback((printerName) => {
        setSelectedPrinter(printerName);
        try {
            localStorage.setItem(LOCAL_KEY, printerName);
        } catch (e) {
            appendLog(`Error saving printer: ${e.message}`);
        }
    }, []);

    // ---------- Connect / Signature / Certificate Promises ----------
    const setupSecurityPromises = useCallback(() => {
        if (!window.qz) {
            appendLog("window.qz not available when setting security promises");
            return;
        }

        // Certificate promise: return cert PEM fetched from backend
        window.qz.security.setCertificatePromise(async function (resolve, reject) {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/certification`, { credentials: "include" });
                if (!res.ok) throw new Error("Failed to fetch certificate: " + res.status);
                const j = await res.json();
                console.log("j", j);
                resolve(j.cert);
            } catch (err) {
                appendLog("Certificate fetch error: " + err);
                reject(err);
            }
        });

        // Signature promise: forward to backend sign endpoint (cookies included)
        window.qz.security.setSignaturePromise(async function (toSign) {
            try {
                const b64 = toBase64Safe(toSign);
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/signature`, {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ toSign: b64 }),
                });
                if (!res.ok) {
                    const text = await res.text().catch(() => "");
                    throw new Error("Sign endpoint error: " + res.status + " " + text);
                }
                const j = await res.json();
                if (!j?.signature) throw new Error("No signature in sign response");
                return j.signature;
            } catch (err) {
                appendLog("Signature promise error: " + err);
                throw err;
            }
        });
    }, []);

    const connectQz = useCallback(
        async ({ force = false } = {}) => {
            if (isConnectingRef.current) {
                appendLog("Already connecting — skipping duplicate connect call");
                return;
            }

            if (typeof window === "undefined" || !window.qz) {
                appendLog("QZ tray JS not loaded or window unavailable");
                return;
            }

            if (connected && !force) {
                appendLog("Already connected to QZ Tray");
                return;
            }

            isConnectingRef.current = true;
            try {
                setupSecurityPromises();

                // connect: wrap in try/catch and set flags appropriately
                await window.qz.websocket.connect();
                websocketActiveRef.current = true;
                setConnected(true);
                reconnectAttemptsRef.current = 0;
                appendLog("Connected to QZ Tray");

                // fetch printers
                const ps = await window.qz.printers.find();
                setPrinters(ps || []);
                appendLog("Printers: " + (ps?.join(", ") || "none"));

                // apply persisted selection if available and valid
                const saved = localStorage.getItem(LOCAL_KEY);
                if (saved && ps && ps.indexOf(saved) !== -1) {
                    setSelectedPrinter(saved);
                    appendLog("Restored default printer: " + saved);
                } else if (ps && ps.length && !selectedPrinter) {
                    setSelectedPrinter(ps[0]);
                }
            } catch (err) {
                appendLog("QZ connect error: " + (err?.toString?.() || err));
                // do not auto-retry indefinitely immediately; use backoff in auto-reconnect
                setConnected(false);
                websocketActiveRef.current = false;
            } finally {
                isConnectingRef.current = false;
            }
        },
        [connected, setupSecurityPromises, selectedPrinter]
    );

    // Disconnect function
    const disconnectQz = useCallback(async () => {
        try {
            if (typeof window !== "undefined" && window.qz && window.qz.websocket && window.qz.websocket.isActive()) {
                await window.qz.websocket.disconnect();
            }
        } catch (e) {
            // ignore disconnect errors
            console.warn("disconnectQz error", e);
        }
        websocketActiveRef.current = false;
        setConnected(false);
        appendLog("Disconnected from QZ Tray");
    }, []);

    // ---------- Auto-reconnect logic ----------
    useEffect(() => {
        if (!mounted) return;
        if (!autoConnect) return;
        // attempt auto connect after small delay (gives time for auth cookies / session to be ready)
        let stopped = false;

        async function tryAutoConnect() {
            await sleep(autoConnectDelay);
            if (stopped) return;
            // Attempt multiple retries with exponential backoff
            for (let attempt = 0; attempt < 6; attempt++) {
                if (stopped) return;
                if (connected) return; // already connected
                appendLog(`Auto-connect attempt #${attempt + 1}`);
                await connectQz();
                if (connected || websocketActiveRef.current) return;
                const backoff = Math.min(1000 * 2 ** attempt, 30_000);
                appendLog(`Auto-connect backoff ${backoff}ms`);
                await sleep(backoff);
            }
            appendLog("Auto-connect attempts exhausted");
        }

        tryAutoConnect();

        return () => {
            stopped = true;
        };
    }, [mounted, autoConnect, connectQz, connected, autoConnectDelay]);

    // ---------- doPrint: normalize payload and call qz.print ----------
    const doPrint = useCallback(
        async (orderId, printApiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/bill-format/${orderId}`) => {
            if (!connected) {
                appendLog("Cannot print: not connected to QZ Tray");
                throw new Error("Not connected");
            }
            if (!selectedPrinter) {
                appendLog("Cannot print: no default printer selected");
                throw new Error("No printer selected");
            }

            appendLog("Requesting print payload: " + printApiUrl);
            // fetch print payload with cookies included (session auth)
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15_000); // 15s timeout
            try {
                const res = await fetch(printApiUrl, {
                    method: "GET",
                    credentials: "include",
                    headers: { "Accept": "application/json" },
                    signal: controller.signal,
                });
                clearTimeout(timeout);
                if (!res.ok) {
                    const txt = await res.text().catch(() => "");
                    throw new Error("Print API error: " + res.status + " " + txt);
                }
                const json = await res.json();

                const payload = json?.bill || json?.payload || json; // support multiple response shapes
                if (!payload) throw new Error("No payload from backend");

                // Normalize to an array of qz data objects:
                let dataToSend = [];

                // Handle the specific API response format: { type: "raw", format: "ESCPOS", data: "..." }
                if (payload.type && payload.data) {
                    dataToSend = [{ type: payload.type, data: payload.data }];
                }
                // Handle legacy payload formats
                else if (Array.isArray(payload)) {
                    dataToSend = payload;
                } else if (payload.data && Array.isArray(payload.data) && payload.data.length > 0 && typeof payload.data[0] === "object" && "type" in payload.data[0]) {
                    dataToSend = payload.data;
                } else if (payload.data && Array.isArray(payload.data) && payload.data.length > 0) {
                    dataToSend = payload.data.map((item) => ({ type: payload.type || "raw", data: item }));
                } else if (payload.data && typeof payload.data === "string") {
                    dataToSend = [{ type: payload.type || "raw", data: payload.data }];
                } else {
                    throw new Error("Unsupported payload shape: " + JSON.stringify(payload));
                }

                if (!dataToSend.length) throw new Error("No printable data found");

                const config = window.qz.configs.create(selectedPrinter);
                await window.qz.print(config, dataToSend);

                return { ok: true };
            } catch (err) {
                if (err.name === "AbortError") {
                    appendLog("Print payload request timed out");
                } else {
                    appendLog("Print error: " + (err?.toString?.() || err));
                }
                throw err;
            }

        },
        [connected, selectedPrinter]
    );

    // ---------- cleanup on unmount ----------
    useEffect(() => {
        return () => {
            try {
                if (typeof window !== "undefined" && window.qz && websocketActiveRef.current && window.qz.websocket.isActive()) {
                    window.qz.websocket.disconnect();
                }
            } catch (e) {
                console.warn("Error disconnecting qz websocket during unmount", e);
            }
        };
    }, []);

    // ---------- context value ----------
    const value = {
        mounted,
        qzLoaded,
        connected,
        printers,
        selectedPrinter,
        setDefaultPrinter,
        connectQz,
        disconnectQz,
        doPrint,
        log,
        appendLog,
    };

    return <QzContext.Provider value={value}>{children}</QzContext.Provider>;
}

// convenience hook
export function useQz() {
    const ctx = useContext(QzContext);
    if (!ctx) throw new Error("useQz must be used inside QzProvider");
    return ctx;
}
