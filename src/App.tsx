import React, { useState, useRef, FC, ReactNode, ChangeEvent, KeyboardEvent } from "react";
// Dev server restart trigger
import {
    Home, Map, Car, MapPin, FolderOpen, Plus, ChevronRight, ChevronLeft,
    Star, Phone, Check, Camera, Clock, Trash2, Wrench, Edit2,
    FileDown, Crown, X, Lock, BookOpen, Navigation,
    Shield, TrendingUp, Compass, Droplets, Zap
} from "lucide-react";

// ─── TYPES ──────────────────────────────────────────────
interface Trip {
    id: string; name: string; emoji: string; date: string;
    km: number; kmDone: number; cost: number; spots: number;
    stars: number; active: boolean; bitacora: BitEntry[];
}
interface BitEntry { id: string; texto: string; foto: string | null; fecha: string; coords: { lat: number, lng: number } | null; }
interface Expense { id: string; cat: string; desc: string; amount: number; date: string; month: string; color: string; icon: string; ts: number; }
interface Repostaje { id: string; litros: number; precio: number; total: number; km: number; date: string; }
interface Mantenimiento { id: string; tipo: string; desc: string; km: number; date: string; costo: number; }
interface Spot { id: string; name: string; loc: string; stars: number; tags: string[]; tipo: string; agua: boolean; elec: boolean; notas: string; foto: string | null; }
interface Doc { id: string; cat: string; name: string; note: string; emoji: string; color: string; label: string; photo: string | null; }
interface NavItem { id: string; l: string; icon: string; color: string; }
interface ChecklistItem { id: number; l: string; done: boolean; }

// ─── PALETTE ────────────────────────────────────────────
const C = {
    viajes: "#2D6A4F",
    spots: "#0077B6",
    seguridad: "#1B4F72",
    gastos: "#E76F00",
    docs: "#C0392B",
    bitacora: "#6B35B5",
    van: "#922B21",
    pro: "#B8860B",
} as const;

const BG = "#F0EDE8";
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

// ─── SEED DATA ───────────────────────────────────────────
const CATS: Record<string, { color: string, icon: string }> = {
    Combustible: { color: "#E76F00", icon: "⛽" },
    Comida: { color: "#2D6A4F", icon: "🍕" },
    Camping: { color: "#0077B6", icon: "⛺" },
    Varios: { color: "#6B35B5", icon: "🛒" },
};
const VAN_FIELDS: { k: string, l: string }[] = [
    { k: "nombre", l: "Nombre" }, { k: "marca", l: "Marca" }, { k: "modelo", l: "Modelo" },
    { k: "año", l: "Año" }, { k: "matricula", l: "Matrícula" }, { k: "km", l: "Kilómetros" },
    { k: "deposito", l: "Depósito (L)" }, { k: "itv", l: "Próxima ITV" },
    { k: "seguro", l: "Compañía seguro" }, { k: "notas", l: "Notas" },
];
const SEED_TRIPS: Trip[] = [
    { id: "T1", name: "Ruta de Invierno", emoji: "❄️", date: "Ene–Feb 2025", km: 1840, kmDone: 1240, cost: 420, spots: 7, stars: 5, active: true, bitacora: [] },
    { id: "T2", name: "Costa Brava", emoji: "🏖️", date: "Ago 2024", km: 920, kmDone: 920, cost: 254, spots: 5, stars: 5, active: false, bitacora: [] },
    { id: "T3", name: "Sierra Nevada", emoji: "⛰️", date: "Ene 2024", km: 680, kmDone: 680, cost: 95, spots: 2, stars: 4, active: false, bitacora: [] },
];
const now = Date.now(); const dayMs = 86400000;
const SEED_EXP: Expense[] = [
    { id: "E1", cat: "Combustible", desc: "Gasolinera AP-7", amount: 85, date: "01 Abr", month: "Abr", color: "#E76F00", icon: "⛽", ts: now - dayMs * 1 },
    { id: "E2", cat: "Comida", desc: "Mercadona", amount: 42, date: "31 Mar", month: "Mar", color: "#2D6A4F", icon: "🍕", ts: now - dayMs * 2 },
    { id: "E3", cat: "Camping", desc: "Camping El Pinar", amount: 18, date: "30 Mar", month: "Mar", color: "#0077B6", icon: "⛺", ts: now - dayMs * 3 },
    { id: "E4", cat: "Combustible", desc: "Repsol autopista", amount: 91, date: "28 Mar", month: "Mar", color: "#E76F00", icon: "⛽", ts: now - dayMs * 5 },
    { id: "E5", cat: "Varios", desc: "Ferretería", amount: 29, date: "27 Mar", month: "Mar", color: "#6B35B5", icon: "🛒", ts: now - dayMs * 6 },
];
const SEED_REPOSTAJES: Repostaje[] = [
    { id: "R1", litros: 55, precio: 1.549, total: 85.00, km: 87450, date: "1/4/2024" },
    { id: "R2", litros: 48, precio: 1.500, total: 72.00, km: 86800, date: "28/3/2024" },
    { id: "R3", litros: 52, precio: 1.500, total: 78.00, km: 86150, date: "22/3/2024" },
    { id: "R4", litros: 50, precio: 1.520, total: 76.00, km: 85500, date: "15/3/2024" },
];
const SEED_MANT: Mantenimiento[] = [
    { id: "M1", tipo: "Aceite", desc: "Cambio aceite 5W-30", km: 87000, date: "Mar 2024", costo: 65 },
    { id: "M2", tipo: "Filtros", desc: "Filtro de aire y aceite", km: 87000, date: "Mar 2024", costo: 35 },
    { id: "M3", tipo: "Frenos", desc: "Revisión pastillas", km: 82000, date: "Oct 2023", costo: 120 },
];
const SEED_SPOTS: Spot[] = [
    { id: "S1", name: "Playa de Bolonia", loc: "Tarifa, Cádiz", stars: 5, tags: ["Playa", "Libre"], tipo: "Playa", agua: true, elec: false, notas: "Dunas espectaculares. Acceso gratuito.", foto: null },
    { id: "S2", name: "Bardenas Reales", loc: "Navarra", stars: 5, tags: ["Desierto", "Wild"], tipo: "Desierto", agua: false, elec: false, notas: "Paisaje lunar único en Europa.", foto: null },
    { id: "S3", name: "Bosque de Oma", loc: "País Vasco", stars: 4, tags: ["Bosque", "Arte"], tipo: "Bosque", agua: true, elec: false, notas: "Árboles pintados por Ibarrola.", foto: null },
];
const TIPO_ICONS: Record<string, string> = { Playa: "🏖️", Bosque: "🌲", Montaña: "⛰️", Desierto: "🏜️", Pueblo: "🏘️", Camping: "⛺", Libre: "🌿", Otro: "📍" };
const NAV: NavItem[] = [
    { id: "home", l: "Inicio", icon: "🏠", color: C.gastos },
    { id: "viajes", l: "Viajes", icon: "🗺️", color: C.viajes },
    { id: "mivan", l: "Mi Van", icon: "🚐", color: C.van },
    { id: "spots", l: "Spots", icon: "📍", color: C.spots },
    { id: "docs", l: "Docs", icon: "📁", color: C.docs },
];
const SEED_CHECKLIST: ChecklistItem[] = [
    { id: 1, l: "Ruedas revisadas", done: true }, { id: 2, l: "Extintor a mano", done: true },
    { id: 3, l: "Botiquín completo", done: false }, { id: 4, l: "Cadenas de nieve", done: false },
    { id: 5, l: "Seguro en vigor", done: true }, { id: 6, l: "Luces revisadas", done: true },
    { id: 7, l: "Niveles de aceite", done: false }, { id: 8, l: "Gas bien cerrado", done: true },
];

// ─── ATOMS ──────────────────────────────────────────────
const Pill: FC<{ c: string, children: ReactNode }> = ({ c, children }) => (
    <span style={{
        fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5,
        padding: "3px 8px", borderRadius: 99, background: c + "22", color: c
    }}>{children}</span>
);

const StarRow: FC<{ n: number, onSet?: (v: number) => void }> = ({ n, onSet }) => (
    <span style={{ display: "flex", gap: 2 }}>
        {[1, 2, 3, 4, 5].map(i => (
            <Star key={i} size={12} onClick={onSet ? () => onSet(i) : undefined}
                fill={i <= n ? "#F5A623" : "none"} stroke={i <= n ? "#F5A623" : "#ccc"}
                style={onSet ? { cursor: "pointer" } : {}} />
        ))}
    </span>
);

const ProgressBar: FC<{ pct: number, color: string }> = ({ pct, color }) => (
    <div style={{ height: 6, borderRadius: 99, background: "rgba(0,0,0,0.1)", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 99, width: `${pct}%`, background: color, transition: "width .8s cubic-bezier(.4,0,.2,1)" }} />
    </div>
);

const Hdr: FC<{ title: string, onBack: () => void, accent?: string, right?: ReactNode, dark?: boolean }> = ({ title, onBack, accent, right, dark }) => (
    <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 18px 12px", background: dark ? "#1a1a1a" : BG, flexShrink: 0,
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,.07)" : "rgba(0,0,0,0.07)"}`,
        position: "sticky", top: 0, zIndex: 20, minHeight: 64, boxSizing: "border-box"
    }}>
        <button onClick={onBack} style={{
            width: 38, height: 38, borderRadius: "50%",
            background: dark ? "#2a2a2a" : "#fff", border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,.1)", zIndex: 2
        }}><ChevronLeft size={20} color={dark ? "#ccc" : "#555"} /></button>
        
        <div style={{ 
            position: "absolute", left: 0, right: 0, textAlign: "center", 
            pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center"
        }}>
            <div style={{ fontWeight: 900, fontSize: 17, color: dark ? "#fff" : "#111", letterSpacing: -0.3 }}>{title}</div>
            {accent && <div style={{ width: 24, height: 3, background: accent, borderRadius: 2, marginTop: 4 }} />}
        </div>
        <div style={{ zIndex: 2, display: "flex", alignItems: "center" }}>
            {right || <div style={{ width: 38 }} />}
        </div>
    </div>
);

const AddBtn: FC<{ onClick: () => void, color: string, size?: number }> = ({ onClick, color, size = 38 }) => (
    <button onClick={onClick} style={{
        width: size, height: size, borderRadius: "50%", background: color,
        border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: `0 4px 14px ${color}55`, flexShrink: 0
    }}>
        <Plus size={size * 0.45} color="#fff" strokeWidth={2.5} />
    </button>
);

const Sheet: FC<{ onClose: () => void, children: ReactNode, dark?: boolean }> = ({ onClose, children, dark }) => (
    <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 60,
        display: "flex", alignItems: "flex-end", justifyContent: "center"
    }} onClick={onClose}>
        <div style={{
            background: dark ? "#1e1e1e" : "#fff", width: "100%", maxWidth: 430,
            borderRadius: "28px 28px 0 0", padding: "8px 24px 40px",
            maxHeight: "92vh", overflowY: "auto"
        }} onClick={e => e.stopPropagation()}>
            <div style={{
                width: 40, height: 4, background: dark ? "rgba(255,255,255,.1)" : "#E5E7EB",
                borderRadius: 2, margin: "12px auto 20px"
            }} />
            {children}
        </div>
    </div>
);

const Card: FC<{ children: ReactNode, style?: React.CSSProperties, dark?: boolean }> = ({ children, style = {}, dark }) => (
    <div style={{
        background: dark ? "#1e1e1e" : "#fff", borderRadius: 22,
        boxShadow: dark ? "0 2px 14px rgba(0,0,0,.4)" : "0 2px 14px rgba(0,0,0,.07)", ...style
    }}>
        {children}
    </div>
);

const Inp: FC<React.InputHTMLAttributes<HTMLInputElement> & { dark?: boolean }> = ({ style = {}, dark, ...props }) => (
    <input {...props} style={{
        border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#EBEBEB"}`,
        borderRadius: 14, padding: "12px 14px", fontSize: 14, fontWeight: 600, outline: "none",
        background: dark ? "#2a2a2a" : "#FAFAFA", color: dark ? "#f0f0f0" : "#111",
        width: "100%", boxSizing: "border-box", ...style as any
    }} />
);

const Txa: FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { dark?: boolean }> = ({ style = {}, dark, ...props }) => (
    <textarea {...props} style={{
        border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#EBEBEB"}`,
        borderRadius: 14, padding: "12px 14px", fontSize: 14, fontWeight: 600, outline: "none",
        background: dark ? "#2a2a2a" : "#FAFAFA", color: dark ? "#f0f0f0" : "#111",
        width: "100%", boxSizing: "border-box", resize: "none", fontFamily: "inherit", ...style as any
    }} />
);

// ─── PRO MODAL ──────────────────────────────────────────
const ProModal: FC<{ onClose: () => void, onActivate: () => void, dark?: boolean }> = ({ onClose, onActivate, dark }) => {
    const tx = dark ? "#f0f0f0" : "#111";
    const mu = dark ? "rgba(255,255,255,.5)" : "#9CA3AF";
    return (
        <Sheet onClose={onClose} dark={dark}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
                <div style={{
                    width: 68, height: 68, borderRadius: 22,
                    background: `linear-gradient(135deg,#F5A623,${C.pro})`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 12px", boxShadow: "0 8px 24px rgba(184,134,11,0.4)"
                }}>
                    <Crown size={30} color="#fff" />
                </div>
                <div style={{ fontWeight: 900, fontSize: 24, color: tx, letterSpacing: -.5 }}>Vancora PRO</div>
                <div style={{ fontSize: 14, color: mu, marginTop: 4 }}>Todo sin límites</div>
            </div>
            <div style={{
                background: dark ? "#2a2a2a" : "#FAFAFA", borderRadius: 20, padding: 18, marginBottom: 20,
                display: "flex", flexDirection: "column", gap: 14
            }}>
                {[
                    { icon: "📊", t: "Informes PDF completos", s: "Exporta gastos con gráficas" },
                    { icon: "📸", t: "Fotos en Spots", s: "Galería ilimitada por lugar" },
                    { icon: "☁️", t: "Sync en la nube", s: "Accede desde cualquier dispositivo" },
                    { icon: "🔔", t: "Alertas ITV y seguro", s: "Recordatorios automáticos" },
                    { icon: "📈", t: "Estadísticas avanzadas", s: "Análisis de consumo y rutas" },
                ].map((f, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: dark ? "rgba(245,166,35,.15)" : "#FFF3E0",
                            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0
                        }}>{f.icon}</div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 13, color: tx }}>{f.t}</div>
                            <div style={{ fontSize: 12, color: mu }}>{f.s}</div>
                        </div>
                    </div>
                ))}
            </div>
            <button onClick={onActivate} style={{
                width: "100%", padding: "18px", borderRadius: 18,
                background: `linear-gradient(135deg,#F5A623,${C.pro})`, color: "#fff", border: "none",
                fontWeight: 900, fontSize: 18, cursor: "pointer",
                boxShadow: "0 8px 24px rgba(245,166,35,0.45)", marginBottom: 10
            }}>
                ✨ Activar PRO — 3,99 € / mes
            </button>
            <div style={{ fontSize: 11, color: mu, textAlign: "center", marginBottom: 10 }}>
                Cancela cuando quieras · Sin permanencia
            </div>
            <button onClick={onClose} style={{
                width: "100%", padding: "13px", borderRadius: 14,
                background: "transparent", color: mu,
                border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`,
                fontWeight: 700, fontSize: 14, cursor: "pointer"
            }}>Ahora no</button>
        </Sheet>
    );
};

// ─── HOME ────────────────────────────────────────────────
const HomeScreen: FC<{
    onNav: (id: string) => void; trips: Trip[]; expenses: Expense[];
    isPro: boolean; onShowPro: () => void; dark: boolean; onToggleDark: () => void;
    onCall: (info: any) => void; segNum: string;
}> = ({ onNav, trips, expenses, isPro, onShowPro, dark, onToggleDark, onCall, segNum }) => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const activeTrip = trips.find(t => t.active);
    const homeBg = dark
        ? "linear-gradient(170deg,#0a0a1a 0%,#0d1220 40%,#0a1a30 100%)"
        : "linear-gradient(170deg,#F0EDE8 0%,#E9E4DC 40%,#DCD7CF 100%)";
    const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";
    
    return (
        <div style={{ height: "100%", display: "flex", flexDirection: "column", background: homeBg }}>
            {/* 1. TOP HEADER */}
            <div style={{ padding: "32px 20px 24px", flexShrink: 0, position: "relative", zIndex: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 14, background: `linear-gradient(135deg, ${C.gastos}, #A84E00)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, boxShadow: `0 8px 16px ${C.gastos}33` }}>🚐</div>
                        <div>
                            <div style={{ fontWeight: 900, fontSize: 22, color: dark ? "#fff" : "#111", letterSpacing: -0.5 }}>Vancora</div>
                            <div style={{ fontSize: 11, color: dark ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Tu compañero de ruta</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={onToggleDark} style={{
                            background: dark ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)",
                            border: `1px solid ${dark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.05)"}`,
                            borderRadius: 14, padding: "8px 12px", cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 6,
                            backdropFilter: "blur(8px)", boxSizing: "border-box"
                        }}>
                            <span style={{ fontSize: 14 }}>{dark ? "☀️" : "🌙"}</span>
                            <span style={{ fontSize: 11, fontWeight: 900, color: dark ? "#fff" : "#111" }}>{dark ? "Día" : "Noche"}</span>
                        </button>
                        <button onClick={onShowPro} style={{
                            background: `linear-gradient(135deg,#F5A623,${C.pro})`,
                            border: "none", borderRadius: 14, padding: "8px 14px",
                            color: "#fff", fontWeight: 900, fontSize: 11, cursor: "pointer",
                            boxShadow: "0 6px 12px rgba(245,166,35,0.3)",
                            letterSpacing: 0.5, textTransform: "uppercase"
                        }}>PRO</button>
                    </div>
                </div>

                {/* 2. STATS STRIP */}
                <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
                    {[
                        { v: String(trips.length), l: "Viajes", c: "#4ADE80", g: ["#064E3B", "#059669"] },
                        { v: `${Math.round(total)}€`, l: "Gastado", c: "#FB923C", g: ["#7C2D12", "#EA580C"] },
                        { v: String(SEED_SPOTS.length), l: "Spots", c: "#60A5FA", g: ["#1E3A8A", "#2563EB"] },
                    ].map((s, i) => (
                        <div key={i} style={{
                            flex: 1, background: dark ? "rgba(255,255,255,.06)" : "#fff",
                            borderRadius: 18, padding: "14px 12px",
                            boxShadow: dark ? "inset 0 0 0 1px rgba(255,255,255,.05)" : "0 4px 16px rgba(0,0,0,0.04)",
                            display: "flex", flexDirection: "column", gap: 2
                        }}>
                            <div style={{ fontSize: 20, fontWeight: 900, color: s.c }}>{s.v}</div>
                            <div style={{ fontSize: 10, color: dark ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.5)", fontWeight: 800, textTransform: "uppercase" }}>{s.l}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. SCROLLABLE AREA */}
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "16px 18px 120px", display: "flex", flexDirection: "column", gap: 14 }}>
                
                {/* 🌟 MI VAN CARD — RE-ADDED HERE 🌟 */}
                <div onClick={() => onNav("mivan")}
                    style={{
                        borderRadius: 32, cursor: "pointer", textAlign: "left",
                        display: "flex", flexDirection: "column",
                        minHeight: 180,
                        background: `linear-gradient(145deg, #0d1b2e 0%, #1a2a44 60%, #922B21 100%)`,
                        padding: "28px 24px 24px", position: "relative",
                        boxShadow: `0 8px 30px rgba(0,0,0,.25), 0 0 0 1px rgba(255,255,255,.05)`,
                        WebkitTapHighlightColor: "transparent"
                    }}>
                    <div style={{ position: "absolute", top: -20, right: -20, width: 110, height: 110, borderRadius: "50%", background: "rgba(146, 43, 33, 0.45)", pointerEvents: "none" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ADE80", boxShadow: "0 0 10px #4ADE80" }} />
                            <span style={{ fontSize: 11, fontWeight: 900, color: "rgba(255,255,255,.7)", textTransform: "uppercase", letterSpacing: 1.5 }}>Centro Técnico</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(255,255,255,.12)", borderRadius: 99, padding: "5px 12px" }}>
                            <span style={{ fontSize: 10, fontWeight: 800, color: "#fff" }}>PANEL</span>
                            <ChevronRight size={12} color="#fff" />
                        </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div style={{ fontSize: 60, lineHeight: 1 }}>🚐</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ color: "#fff", fontWeight: 900, fontSize: 24, letterSpacing: -0.5 }}>Mi Van</div>
                            <div style={{ color: "rgba(255,255,255,.5)", fontSize: 12, fontWeight: 600, marginTop: 4 }}>Estado · Mantenimiento · Datos</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                        {[{ icon: "🛣️", v: "87.450", l: "km" }, { icon: "⛽", v: "75L", l: "depósito" }, { icon: "🔧", v: "Oct 25", l: "ITV" }].map((s, i) => (
                            <div key={i} style={{ flex: 1, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.15)", borderRadius: 14, padding: "8px", textAlign: "center" }}>
                                <div style={{ fontSize: 16, marginBottom: 4 }}>{s.icon}</div>
                                <div style={{ color: "#fff", fontWeight: 900, fontSize: 12 }}>{s.v}</div>
                                <div style={{ color: "rgba(255,255,255,.4)", fontSize: 9, fontWeight: 700, marginTop: 2 }}>{s.l}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 4. ACTIVE TRIP BANNER */}
                {activeTrip && (
                    <div onClick={() => onNav("viajes")} style={{ background: `linear-gradient(135deg,${C.viajes},#1a3c2a)`, borderRadius: 20, padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: `0 6px 20px ${C.viajes}55` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <span style={{ fontSize: 28 }}>{activeTrip.emoji}</span>
                            <div>
                                <div style={{ color: "#fff", fontWeight: 900, fontSize: 15 }}>{activeTrip.name}</div>
                                <div style={{ color: "rgba(255,255,255,.7)", fontSize: 11 }}>Ruta actual activa</div>
                            </div>
                        </div>
                        <ChevronRight size={20} color="rgba(255,255,255,.6)" />
                    </div>
                )}

                {/* 5. TILES GRID */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[
                        { id: "viajes", label: "Viajes", sub: "Rutas", icon: "🗺️", color: C.viajes },
                        { id: "spots", label: "Spots", sub: "Lugares", icon: "📍", color: C.spots },
                        { id: "seguridad", label: "Seguridad", sub: "Nivel", icon: "🛡️", color: C.seguridad },
                        { id: "gastos", label: "Gastos", sub: "Control", icon: "💰", color: C.gastos },
                        { id: "docs", label: "Docs", sub: "Papeles", icon: "📁", color: C.docs },
                        { id: "bitacora", label: "Bitácora", sub: "Diario", icon: "📓", color: C.bitacora },
                    ].map(tile => (
                        <button key={tile.id} onClick={() => onNav(tile.id)} style={{ borderRadius: 26, border: "none", cursor: "pointer", background: `linear-gradient(145deg,${tile.color},${tile.color}cc)`, padding: "22px 18px 18px", textAlign: "left", boxShadow: `0 8px 24px ${tile.color}44`, display: "flex", flexDirection: "column", minHeight: 130, position: "relative", overflow: "hidden", WebkitTapHighlightColor: "transparent" }}>
                            <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,.1)" }} />
                            <div style={{ fontSize: 36, marginBottom: "auto" }}>{tile.icon}</div>
                            <div style={{ marginTop: 16 }}>
                                <div style={{ color: "#fff", fontWeight: 900, fontSize: 15 }}>{tile.label}</div>
                                <div style={{ color: "rgba(255,255,255,.7)", fontSize: 11 }}>{tile.sub}</div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* 6. QUICK ASSISTANCE BUTTON */}
                <button onClick={() => onCall({ label: "Asistencia Seguro", sub: "Cobertura 24h", icon: "🛻", color: C.gastos, num: segNum })}
                    style={{
                        marginTop: 6, width: "100%", padding: "18px 20px", borderRadius: 28,
                        background: dark ? "rgba(255,255,255,.05)" : "#fff",
                        border: `2px dashed ${dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`,
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        cursor: "pointer", WebkitTapHighlightColor: "transparent",
                        boxSizing: "border-box"
                    }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.gastos + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Phone size={20} color={C.gastos} />
                        </div>
                        <div style={{ textAlign: "left" }}>
                            <div style={{ fontWeight: 900, fontSize: 15, color: tx }}>Asistencia en viaje</div>
                            <div style={{ fontSize: 12, color: mu, marginTop: 2 }}>{segNum}</div>
                        </div>
                    </div>
                    <ChevronRight size={18} color={mu} />
                </button>
            </div>
        </div>
    );
};


// ─── VIAJES ──────────────────────────────────────────────
const ViajesScreen: FC<{
    onBack: () => void; trips: Trip[]; setTrips: (fn: (p: Trip[]) => Trip[]) => void;
    onQuickExp: () => void; dark: boolean;
}> = ({ onBack, trips, setTrips, onQuickExp, dark }) => {
    const [form, setForm] = useState(false);
    const [nm, setNm] = useState("");
    const [expanded, setExpanded] = useState<string | null>(null);
    const [editTrip, setEditTrip] = useState<{ id: string, field: string } | null>(null);
    const [openBit, setOpenBit] = useState<string | null>(null);
    const [bitForm, setBitForm] = useState(false);
    const [bitTxt, setBitTxt] = useState("");
    const [bitCoords, setBitCoords] = useState<{ lat: number, lng: number } | null>(null);
    const [gpsLoad, setGpsLoad] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const cardBg = dark ? "#1e1e1e" : "#fff";
    const tx = dark ? "#f0f0f0" : "#111";
    const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const addTrip = () => {
        if (!nm.trim()) return;
        const t: Trip = { id: uid(), name: nm.trim(), emoji: "🚐", date: new Date().toLocaleDateString("es-ES", { month: "short", year: "numeric" }), km: 0, kmDone: 0, cost: 0, spots: 0, stars: 5, active: false, bitacora: [] };
        setTrips(p => [t, ...p]); setNm(""); setForm(false); setExpanded(t.id);
    };
    const saveField = (id: string, k: string, v: string) => {
        setTrips(p => p.map(t => t.id === id ? { ...t, [k]: ["name", "date", "emoji"].includes(k) ? v : (+v || 0) } : t));
        setEditTrip(null);
    };
    const getGPS = () => {
        if (!navigator.geolocation) return;
        setGpsLoad(true);
        navigator.geolocation.getCurrentPosition(
            p => { setBitCoords({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }); setGpsLoad(false); },
            () => setGpsLoad(false), { timeout: 8000 }
        );
    };
    const handleBitPhoto = (e: ChangeEvent<HTMLInputElement>, tripId: string) => {
        const file = e.target.files?.[0]; if (!file) return;
        const r = new FileReader();
        r.onload = ev => {
            const d = new Date(), ts = `${d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })} · ${d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
            setTrips(p => p.map(t => t.id === tripId ? { ...t, bitacora: [{ id: uid(), texto: "", foto: ev.target?.result as string, fecha: ts, coords: null }, ...t.bitacora] } : t));
        };
        r.readAsDataURL(file); e.target.value = "";
    };
    const addBitEntry = (tripId: string) => {
        if (!bitTxt.trim() && !bitCoords) return;
        const d = new Date(), ts = `${d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })} · ${d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
        setTrips(p => p.map(t => t.id === tripId ? { ...t, bitacora: [{ id: uid(), texto: bitTxt.trim(), foto: null, fecha: ts, coords: bitCoords }, ...t.bitacora] } : t));
        setBitTxt(""); setBitCoords(null); setBitForm(false);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Mis Viajes" onBack={onBack} accent={C.viajes} dark={dark}
                right={<AddBtn onClick={() => setForm(f => !f)} color={C.viajes} />} />
            <div style={{
                flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch",
                padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12
            }}>
                {form && (
                    <Card dark={dark} style={{ flexShrink: 0, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                        <Inp value={nm} onChange={(e: ChangeEvent<HTMLInputElement>) => setNm(e.target.value)} placeholder="Nombre del viaje…" dark={dark} />
                        <button onClick={addTrip} style={{ background: C.viajes, color: "#fff", border: "none", borderRadius: 14, padding: "13px", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>✅ Crear viaje</button>
                    </Card>
                )}
                {trips.map(tr => {
                    const pct = tr.km > 0 ? Math.round(tr.kmDone / tr.km * 100) : 100;
                    const isExp = expanded === tr.id;
                    const isBit = openBit === tr.id;
                    const bitCount = tr.bitacora.length;
                    return (
                        <Card key={tr.id} dark={dark} style={{ flexShrink: 0, overflow: "hidden", outline: tr.active ? `2.5px solid ${C.viajes}` : "none", outlineOffset: 2 }}>
                            <div style={{ padding: "14px 14px", background: tr.active ? C.viajes + "12" : cardBg, cursor: "pointer" }}
                                onClick={() => setExpanded(isExp ? null : tr.id)}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div style={{
                                        width: 48, height: 48, borderRadius: 16,
                                        background: tr.active ? C.viajes + "22" : dark ? "#2a2a2a" : "#F5F2ED",
                                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0
                                    }}>{tr.emoji}</div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                            <span style={{ fontWeight: 900, fontSize: 15, color: tx, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tr.name}</span>
                                            {tr.active && <span style={{ fontSize: 8, fontWeight: 900, color: "#fff", background: C.viajes, padding: "2px 6px", borderRadius: 99, flexShrink: 0, textTransform: "uppercase", letterSpacing: .5 }}>ACTUAL</span>}
                                        </div>
                                        <div style={{ color: mu, fontSize: 11, marginTop: 1 }}>{tr.date}</div>
                                        <div style={{ marginTop: 2 }}><StarRow n={tr.stars} /></div>
                                    </div>
                                    <div style={{ display: "flex", gap: 5, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                                        <button onClick={() => { setOpenBit(isBit ? null : tr.id); setBitForm(false); if (!isExp) setExpanded(tr.id); }}
                                            style={{
                                                width: 32, height: 32, borderRadius: 9, background: isBit ? C.bitacora : C.bitacora + "22",
                                                border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                                fontSize: 16, position: "relative"
                                            }}>
                                            📓
                                            {bitCount > 0 && <span style={{
                                                position: "absolute", top: -4, right: -4, width: 14, height: 14,
                                                borderRadius: "50%", background: C.bitacora, color: "#fff", fontSize: 8, fontWeight: 900,
                                                display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid " + cardBg
                                            }}>{bitCount}</span>}
                                        </button>
                                        <button onClick={() => setExpanded(isExp ? null : tr.id)}
                                            style={{
                                                width: 32, height: 32, borderRadius: 9, background: dark ? "#2a2a2a" : "#F3F4F6",
                                                border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                                transition: "transform .25s", transform: isExp ? "rotate(90deg)" : "none"
                                            }}>
                                            <ChevronRight size={14} color={mu} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            {isExp && (
                                <div style={{ borderTop: `2px solid ${C.viajes}22` }}>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, padding: "12px 14px" }}>
                                        {([{ k: "km", l: "Distancia", v: `${tr.km}km` }, { k: "cost", l: "Gastado", v: `€${tr.cost}` }, { k: "spots", l: "Spots", v: String(tr.spots) }] as { k: string, l: string, v: string }[]).map(s => (
                                            <div key={s.k} style={{ background: dark ? "#2a2a2a" : "#F8F8F8", borderRadius: 14, padding: "8px 0", textAlign: "center" }}>
                                                {editTrip?.id === tr.id && editTrip?.field === s.k
                                                    ? <input autoFocus type="number" defaultValue={String((tr as any)[s.k])}
                                                        onBlur={(e: ChangeEvent<HTMLInputElement>) => saveField(tr.id, s.k, e.target.value)}
                                                        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") saveField(tr.id, s.k, (e.target as HTMLInputElement).value); }}
                                                        style={{ width: "80%", border: "none", borderBottom: `2px solid ${C.viajes}`, outline: "none", fontSize: 14, fontWeight: 900, textAlign: "center", background: "transparent", color: tx }} />
                                                    : <div onClick={() => setEditTrip({ id: tr.id, field: s.k })} style={{ fontWeight: 900, fontSize: 14, color: tx, cursor: "pointer" }}>{s.v}</div>
                                                }
                                                <div style={{ fontSize: 10, color: mu }}>{s.l}</div>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ padding: "0 14px 10px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: mu, marginBottom: 5 }}>
                                            <span>{tr.kmDone} km</span>
                                            <span style={{ fontWeight: 900, color: tr.active ? C.viajes : mu }}>{pct}%</span>
                                        </div>
                                        <ProgressBar pct={pct} color={tr.active ? C.viajes : C.seguridad} />
                                    </div>
                                    <div style={{ padding: "0 14px 10px", display: "flex", gap: 8 }}>
                                        <span style={{ fontSize: 11, color: mu }}>Valoración:</span>
                                        <StarRow n={tr.stars} onSet={v => saveField(tr.id, "stars", String(v))} />
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderTop: `1px solid ${dark ? "rgba(255,255,255,.06)" : "#F0F0F0"}` }}>
                                        {[
                                            { l: "+ Gasto", icon: "💸", color: C.gastos, fn: () => onQuickExp() },
                                            { l: tr.active ? "✓ Activo" : "Activar", icon: "🗺️", color: tr.active ? C.viajes : mu, fn: () => setTrips(p => p.map(t => t.id === tr.id ? { ...t, active: !t.active } : t)) },
                                            { l: "Borrar", icon: "🗑️", color: "#EF4444", fn: () => setTrips(p => p.filter(t => t.id !== tr.id)) },
                                        ].map((a, i) => (
                                            <button key={i} onClick={a.fn} style={{
                                                padding: "12px 0", border: "none",
                                                borderRight: i < 2 ? `1px solid ${dark ? "rgba(255,255,255,.06)" : "#F0F0F0"}` : "none",
                                                background: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, color: a.color,
                                                display: "flex", flexDirection: "column", alignItems: "center", gap: 3
                                            }}>
                                                <span style={{ fontSize: 16 }}>{a.icon}</span>{a.l}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {isBit && (
                                <div style={{ borderTop: `2px solid ${C.bitacora}22`, background: dark ? "#181818" : "#FAFAFA" }}>
                                    <div onClick={() => setBitForm(f => !f)} style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", WebkitTapHighlightColor: "transparent" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                            <span style={{ fontSize: 20 }}>📓</span>
                                            <span style={{ fontWeight: 900, fontSize: 14, color: tx }}>Bitácora</span>
                                            <span style={{ fontSize: 12, color: mu, fontWeight: 700 }}>({bitCount} entradas)</span>
                                        </div>
                                        <button style={{ width: 30, height: 30, borderRadius: 10, background: bitForm ? "#FEE2E2" : C.bitacora, color: bitForm ? "#EF4444" : "#fff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                                            <span style={{ fontSize: 18, lineHeight: 1, marginTop: -2 }}>{bitForm ? "×" : "+"}</span>
                                        </button>
                                    </div>
                                    {bitForm && (
                                        <div style={{ margin: "0 12px 12px", background: cardBg, borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.05)" }}>
                                            <div style={{ overflowY: "auto", WebkitOverflowScrolling: "touch", maxHeight: 420, padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                                                <Txa value={bitTxt} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setBitTxt(e.target.value)}
                                                    rows={4} placeholder="¿Qué momento vas a recordar?" dark={dark} 
                                                    style={{
                                                        minHeight: 110, padding: 16, borderRadius: 16, fontSize: 13, resize: "none",
                                                        background: dark ? "rgba(255,255,255,.05)" : "#F9FAFB", border: dark ? "1px solid rgba(255,255,255,.1)" : "1px solid #F3F4F6",
                                                        boxShadow: dark ? "none" : "inset 0 2px 6px rgba(0,0,0,.02)"
                                                    }} />
                                                <div style={{ display: "flex", gap: 10 }}>
                                                    <button onClick={getGPS} style={{
                                                        flex: 1, background: bitCoords ? C.viajes : dark ? "rgba(255,255,255,.08)" : "#F3F4F6", color: bitCoords ? "#fff" : dark ? "#e0e0e0" : "#4B5563",
                                                        border: "none", borderRadius: 14, padding: "12px", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, transition: "background 0.2s"
                                                    }}>
                                                        <MapPin size={15} />{gpsLoad ? "Buscando…" : bitCoords ? "GPS Listo" : "Añadir GPS"}
                                                    </button>
                                                    <label style={{
                                                        flex: 1, background: dark ? "rgba(255,255,255,.08)" : "#F3F4F6", color: dark ? "#e0e0e0" : "#4B5563",
                                                        border: "none", borderRadius: 14, padding: "12px", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, transition: "background 0.2s"
                                                    }}>
                                                        <Camera size={15} /> Añadir Foto
                                                        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleBitPhoto(e, tr.id)} />
                                                    </label>
                                                </div>
                                                <button onClick={() => addBitEntry(tr.id)} style={{
                                                    background: `linear-gradient(135deg, ${C.bitacora}, #4a1a7a)`, color: "#fff", border: "none", borderRadius: 16, padding: "15px",
                                                    fontWeight: 900, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                                                    boxShadow: dark ? "0 4px 14px rgba(0,0,0,0.4)" : "0 4px 14px rgba(74,26,122,0.25)", marginTop: 4
                                                }}>Guardar entrada</button>
                                            </div>
                                        </div>
                                    )}
                                    {bitCount === 0 && !bitForm && (
                                        <div style={{ textAlign: "center", padding: "20px", color: mu }}>
                                            <div style={{ fontSize: 36, marginBottom: 6 }}>📖</div>
                                            <div style={{ fontWeight: 700, fontSize: 13, color: tx }}>Sin entradas</div>
                                        </div>
                                    )}
                                    {tr.bitacora.map((e, i) => (
                                        <div key={e.id} style={{ display: "flex", gap: 10, padding: "0 14px 12px" }}>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 14, flexShrink: 0 }}>
                                                <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.bitacora, marginTop: 4, flexShrink: 0 }} />
                                                {i < tr.bitacora.length - 1 && <div style={{ width: 2, flex: 1, background: dark ? "rgba(255,255,255,.1)" : "#E5E7EB", marginTop: 4 }} />}
                                            </div>
                                            <div style={{ flex: 1, background: cardBg, borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,.06)", marginBottom: 4 }}>
                                                {e.foto && <img src={e.foto} alt="" style={{ width: "100%", height: 100, objectFit: "cover", display: "block" }} />}
                                                <div style={{ padding: 12 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                                        <span style={{ fontSize: 11, color: mu, fontWeight: 600 }}><Clock size={10} /> {e.fecha}</span>
                                                        <button onClick={() => setTrips(p => p.map(t => t.id === tr.id ? { ...t, bitacora: t.bitacora.filter(x => x.id !== e.id) } : t))} style={{ background: "none", border: "none", cursor: "pointer" }}>
                                                            <Trash2 size={13} color={dark ? "rgba(255,255,255,.2)" : "#D1D5DB"} />
                                                        </button>
                                                    </div>
                                                    {e.texto && <p style={{ fontSize: 13, color: dark ? "rgba(255,255,255,.8)" : "#374151", lineHeight: 1.5, margin: 0 }}>{e.texto}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div style={{ height: 8 }} />
                                </div>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

// ─── GASTOS ──────────────────────────────────────────────
const GastosScreen: FC<{
    onBack: () => void; expenses: Expense[]; setExpenses: (fn: (p: Expense[]) => Expense[]) => void;
    isPro: boolean; onShowPro: () => void; dark: boolean;
    expLimits: { dia: number, semana: number, mes: number };
    setExpLimits: (v: { dia: number, semana: number, mes: number }) => void;
}> = ({ onBack, expenses, setExpenses, isPro, onShowPro, dark, expLimits, setExpLimits }) => {
    const [open, setOpen] = useState(false);
    const [fd, setFd] = useState(""); const [fa, setFa] = useState(""); const [fc, setFc] = useState("Combustible");
    const [filterCat, setFilterCat] = useState<string | null>(null);
    const [activeMonth, setActiveMonth] = useState<string | null>(null);
    const [openLimits, setOpenLimits] = useState(false);
    const [cfgD, setCfgD] = useState(expLimits.dia ? String(expLimits.dia) : "");
    const [cfgS, setCfgS] = useState(expLimits.semana ? String(expLimits.semana) : "");
    const [cfgM, setCfgM] = useState(expLimits.mes ? String(expLimits.mes) : "");
    const [cfgActive, setCfgActive] = useState(expLimits.dia > 0 || expLimits.semana > 0 || expLimits.mes > 0);
    const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const monthlyMap: Record<string, number> = {};
    expenses.forEach(e => { const m = e.month || ""; monthlyMap[m] = (monthlyMap[m] || 0) + e.amount; });
    const chartData = Object.entries(monthlyMap);
    const maxVal = Math.max(...chartData.map(([, v]) => v), 1);
    const catTotals: Record<string, number> = {};
    expenses.forEach(e => { catTotals[e.cat] = (catTotals[e.cat] || 0) + e.amount; });
    const displayTotal = activeMonth ? (monthlyMap[activeMonth] || 0) : total;
    const displayLabel = activeMonth ? `Total ${activeMonth}` : "Total gastado";
    const filtered = filterCat ? expenses.filter(e => e.cat === filterCat) : expenses;

    const addExp = () => {
        const n = parseFloat(fa); if (!fd.trim() || isNaN(n)) return;
        const d = new Date(), dt = `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleDateString("es-ES", { month: "short" })}`;
        const mon = d.toLocaleDateString("es-ES", { month: "short" });
        const { color, icon } = CATS[fc];
        setExpenses(p => [{ id: uid(), cat: fc, desc: fd.trim(), amount: n, date: dt, month: mon, color, icon, ts: Date.now() }, ...p]);
        setFd(""); setFa(""); setOpen(false);
    };

    const saveLimits = () => {
        setExpLimits({ dia: parseFloat(cfgD) || 0, semana: parseFloat(cfgS) || 0, mes: parseFloat(cfgM) || 0 });
        setOpenLimits(false);
    };

    const nowTs = Date.now();
    const startOfToday = new Date().setHours(0,0,0,0);
    const currMonthLabel = new Date().toLocaleDateString("es-ES", { month: "short" });
    const spentToday = expenses.filter(e => e.ts >= startOfToday).reduce((s, e) => s + e.amount, 0);
    const spentWeek = expenses.filter(e => e.ts >= nowTs - dayMs * 7).reduce((s, e) => s + e.amount, 0);
    const spentMonth = expenses.filter(e => e.month === currMonthLabel).reduce((s, e) => s + e.amount, 0);

    const checkLimit = (spent: number, limit: number) => limit > 0 ? { pct: spent / limit, exceeded: spent >= limit, warn: spent / limit >= 0.8 } : null;
    
    // Limits
    const activeAlarms = [
        { label: "Hoy", l: checkLimit(spentToday, expLimits.dia), spent: spentToday, limit: expLimits.dia },
        { label: "Últimos 7 días", l: checkLimit(spentWeek, expLimits.semana), spent: spentWeek, limit: expLimits.semana },
        { label: "Mes actual", l: checkLimit(spentMonth, expLimits.mes), spent: spentMonth, limit: expLimits.mes }
    ].filter(x => x.l !== null);

    const anyAlarmOn = activeAlarms.some(a => a.l!.warn);

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Gastos" onBack={onBack} accent={C.gastos} dark={dark} right={
                <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setOpenLimits(true)} style={{ width: 38, height: 38, borderRadius: "50%", background: dark ? "#2a2a2a" : "#fff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,.1)", position: "relative" }}>
                        <Zap size={18} color={anyAlarmOn ? "#F59E0B" : (dark ? "#ccc" : "#555")} />
                        {anyAlarmOn && <div style={{ position: "absolute", top: 4, right: 4, width: 10, height: 10, background: "#EF4444", borderRadius: "50%", border: `2px solid ${dark ? "#2a2a2a" : "#fff"}` }} />}
                    </button>
                    <button onClick={isPro ? () => {
                        const rows = expenses.map(e => `<tr><td>${e.date}</td><td>${e.desc}</td><td style="text-align:right;color:${e.color}">-${e.amount}€</td></tr>`).join("");
                        const html = `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th{background:#E76F00;color:#fff;padding:10px}td{padding:9px;border-bottom:1px solid #eee}.total{font-size:32px;font-weight:900;color:#E76F00}</style></head><body><h1>🚐 Vancora — Gastos</h1><div class="total">${total.toFixed(2)}€</div><table><thead><tr><th>Fecha</th><th>Descripción</th><th>Importe</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()<\/script></body></html>`;
                        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = "gastos-vancora.html"; a.click();
                    } : onShowPro}
                        style={{ width: 38, height: 38, borderRadius: "50%", background: dark ? "#2a2a2a" : "#fff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,.1)", position: "relative" }}>
                        <FileDown size={16} color={dark ? "#ccc" : "#555"} />
                        {!isPro && <Lock size={8} color="#F5A623" style={{ position: "absolute", bottom: 6, right: 6 }} />}
                    </button>
                    <AddBtn onClick={() => setOpen(s => !s)} color={C.gastos} />
                </div>
            } />
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12 }}>
                {/* Banner — label y número nunca se superponen */}
                <div style={{
                    background: `linear-gradient(140deg,${C.gastos},#a84e00)`, borderRadius: 24,
                    padding: "24px 24px 20px", boxShadow: `0 8px 28px ${C.gastos}44`,
                    display: "flex", flexDirection: "column", gap: 0
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 22, marginBottom: 6 }}>
                        <span style={{
                            fontSize: 12, color: "rgba(255,255,255,.75)", fontWeight: 700,
                            background: "rgba(255,255,255,.15)", padding: "3px 10px", borderRadius: 99, letterSpacing: .3
                        }}>
                            {displayLabel}
                        </span>
                        {activeMonth && (
                            <button onClick={() => setActiveMonth(null)} style={{
                                background: "rgba(255,255,255,.25)", border: "none",
                                borderRadius: "50%", width: 20, height: 20, cursor: "pointer", color: "#fff", fontSize: 11,
                                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, lineHeight: "1"
                            }}>✕</button>
                        )}
                    </div>
                    <div style={{ fontSize: 56, fontWeight: 900, color: "#fff", letterSpacing: -2, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                        {displayTotal.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "rgba(255,255,255,.7)", marginTop: 2 }}>EUR</div>
                </div>

                {activeAlarms.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, paddingLeft: 2 }}>
                            <Zap size={14} color={anyAlarmOn ? "#F59E0B" : "#10B981"} />
                            <span style={{ fontSize: 12, fontWeight: 800, color: anyAlarmOn ? "#F59E0B" : "#10B981", textTransform: "uppercase", letterSpacing: 1 }}>
                                {anyAlarmOn ? "Alerta de presupuesto" : "Presupuestos activos"}
                            </span>
                        </div>
                        {activeAlarms.map((a, i) => {
                            const p = Math.min(a.l!.pct * 100, 100);
                            const exceeded = a.l!.exceeded;
                            const warn = a.l!.warn;
                            const color = exceeded ? "#EF4444" : warn ? "#F59E0B" : "#10B981";
                            const gradFrom = exceeded ? "#7F1D1D" : warn ? "#78350F" : "#064E3B";
                            const gradTo = exceeded ? "#DC2626" : warn ? "#D97706" : "#059669";
                            const emoji = exceeded ? "🚨" : warn ? "⚠️" : "✅";
                            const statusText = exceeded ? "Superado" : warn ? "Casi al límite" : "Bajo control";
                            const periodEmoji = a.label === "Hoy" ? "☀️" : a.label.includes("7") ? "📅" : "📆";
                            const remaining = Math.max(a.limit - a.spent, 0);

                            return (
                                <div key={i} style={{
                                    borderRadius: 22,
                                    background: dark
                                        ? `linear-gradient(135deg, ${gradFrom}55, ${gradFrom}22)`
                                        : `linear-gradient(135deg, ${color}10, ${color}05)`,
                                    border: `1.5px solid ${color}${exceeded ? "66" : "33"}`,
                                    boxShadow: exceeded ? `0 4px 20px ${color}33` : warn ? `0 4px 16px ${color}22` : "none",
                                    overflow: "hidden"
                                }}>
                                    <div style={{ padding: "14px 16px 12px", display: "flex", alignItems: "center", gap: 12 }}>
                                        {/* Donut-style circular indicator */}
                                        <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
                                            <svg width="56" height="56" viewBox="0 0 56 56" style={{ transform: "rotate(-90deg)" }}>
                                                <circle cx="28" cy="28" r="22" fill="none" stroke={dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)"} strokeWidth="5" />
                                                <circle cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="5"
                                                    strokeDasharray={`${2 * Math.PI * 22}`}
                                                    strokeDashoffset={`${2 * Math.PI * 22 * (1 - p / 100)}`}
                                                    strokeLinecap="round"
                                                    style={{ transition: "stroke-dashoffset .6s ease, stroke .3s" }}
                                                />
                                            </svg>
                                            <div style={{
                                                position: "absolute", inset: 0, display: "flex", alignItems: "center",
                                                justifyContent: "center", fontSize: 10, fontWeight: 900, color,
                                                flexDirection: "column", lineHeight: 1
                                            }}>
                                                <span>{Math.round(p)}%</span>
                                            </div>
                                        </div>
                                        
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                                                <span style={{ fontSize: 14 }}>{periodEmoji}</span>
                                                <span style={{ fontSize: 14, fontWeight: 900, color: dark ? "#f0f0f0" : "#111" }}>{a.label}</span>
                                                <span style={{ fontSize: 10, fontWeight: 800, color, background: color + "22", padding: "2px 8px", borderRadius: 99 }}>{emoji} {statusText}</span>
                                            </div>
                                            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                                                <span style={{ fontSize: 22, fontWeight: 900, color, letterSpacing: -1 }}>{a.spent.toFixed(0)}€</span>
                                                <span style={{ fontSize: 13, color: dark ? "rgba(255,255,255,.4)" : "#9CA3AF", fontWeight: 600 }}>de {a.limit}€</span>
                                            </div>
                                        </div>

                                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                                            <div style={{ fontSize: 10, color: dark ? "rgba(255,255,255,.4)" : "#9CA3AF", fontWeight: 700, marginBottom: 2 }}>QUEDAN</div>
                                            <div style={{ fontSize: 18, fontWeight: 900, color: exceeded ? "#EF4444" : dark ? "#f0f0f0" : "#111" }}>
                                                {exceeded ? "0€" : `${remaining.toFixed(0)}€`}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom bar */}
                                    <div style={{ height: 4, background: dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)", overflow: "hidden" }}>
                                        <div style={{
                                            height: "100%", width: `${p}%`,
                                            background: `linear-gradient(90deg, ${gradTo}, ${color})`,
                                            transition: "width .6s ease"
                                        }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                {/* Gráfica interactiva */}
                {chartData.length > 0 && (
                    <Card dark={dark} style={{ padding: "16px 12px 12px" }}>
                        <div style={{ fontWeight: 900, fontSize: 14, color: tx, marginBottom: 14, paddingLeft: 4 }}>
                            Gastos mensuales
                            {activeMonth && <span style={{ fontSize: 11, color: C.gastos, marginLeft: 8, fontWeight: 700 }}>• {activeMonth}</span>}
                        </div>
                        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 120 }}>
                            {chartData.map(([mon, val]) => {
                                const isActive = activeMonth === mon;
                                const h = Math.round((val / maxVal) * 72) + 12;
                                return (
                                    <button key={mon} onClick={() => setActiveMonth(activeMonth === mon ? null : mon)}
                                        style={{
                                            flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
                                            gap: 6, background: "none", border: "none", cursor: "pointer", padding: "4px 0",
                                            minWidth: 0, WebkitTapHighlightColor: "transparent"
                                        }}>
                                        <span style={{
                                            fontSize: 12, color: isActive ? "#fff" : "transparent", fontWeight: 900, lineHeight: 1, whiteSpace: "nowrap",
                                            background: isActive ? C.gastos : "transparent", padding: isActive ? "5px 9px" : "0", borderRadius: 8,
                                            boxShadow: isActive ? `0 4px 12px ${C.gastos}66` : "none",
                                            opacity: isActive ? 1 : 0, transform: isActive ? "translateY(-2px)" : "translateY(4px)", transition: "all .25s"
                                        }}>
                                            {val.toFixed(0)}€
                                        </span>
                                        <div style={{
                                            width: "100%", minHeight: 16, height: `${h}px`, borderRadius: "7px 7px 0 0",
                                            background: isActive ? C.gastos : C.gastos + "50", transition: "all .25s",
                                            transform: isActive ? "scaleY(1.06)" : "scaleY(1)", transformOrigin: "bottom",
                                            boxShadow: isActive ? `0 4px 12px ${C.gastos}66` : "none"
                                        }} />
                                        <span style={{ fontSize: 11, color: isActive ? C.gastos : mu, fontWeight: isActive ? 900 : 600, lineHeight: 1, marginTop: 2 }}>{mon}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                )}
                {/* Categorías */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
                    {Object.entries(CATS).map(([cat, { color, icon }]) => {
                        const isAct = filterCat === cat;
                        return (
                            <button key={cat} onClick={() => setFilterCat(isAct ? null : cat)}
                                style={{
                                    background: isAct ? color : dark ? "#1e1e1e" : "#fff", borderRadius: 18, padding: "10px 4px",
                                    display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                                    boxShadow: isAct ? `0 4px 14px ${color}44` : dark ? "0 1px 6px rgba(0,0,0,.3)" : "0 1px 6px rgba(0,0,0,.05)",
                                    border: `2px solid ${isAct ? color : "transparent"}`, cursor: "pointer", transition: "all .2s"
                                }}>
                                <div style={{ width: 36, height: 36, borderRadius: "50%", background: isAct ? "rgba(255,255,255,.3)" : color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>{icon}</div>
                                <div style={{ fontSize: 9, color: isAct ? "#fff" : mu, fontWeight: 700, textAlign: "center", lineHeight: 1.2 }}>{cat}</div>
                                <div style={{ fontWeight: 900, fontSize: 13, color: isAct ? "#fff" : tx }}>{catTotals[cat] || 0}</div>
                            </button>
                        );
                    })}
                </div>
                {filterCat && (
                    <div style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        background: CATS[filterCat].color + "18", borderRadius: 12, padding: "8px 14px",
                        border: `1.5px solid ${CATS[filterCat].color}44`
                    }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: CATS[filterCat].color }}>{CATS[filterCat].icon} {filterCat}</span>
                        <button onClick={() => setFilterCat(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: CATS[filterCat].color }}>×</button>
                    </div>
                )}
                {open && (
                    <Card dark={dark} style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {Object.keys(CATS).map(cat => (
                                <button key={cat} onClick={() => setFc(cat)} style={{ padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700, border: "2px solid", cursor: "pointer", borderColor: fc === cat ? CATS[cat].color : dark ? "rgba(255,255,255,.12)" : "#E5E7EB", background: fc === cat ? CATS[cat].color : "transparent", color: fc === cat ? "#fff" : mu }}>
                                    {CATS[cat].icon} {cat}
                                </button>
                            ))}
                        </div>
                        <Inp value={fd} onChange={(e: ChangeEvent<HTMLInputElement>) => setFd(e.target.value)} placeholder="Descripción…" dark={dark} />
                        <Inp type="number" value={fa} onChange={(e: ChangeEvent<HTMLInputElement>) => setFa(e.target.value)} placeholder="Cantidad €" dark={dark} />
                        <button onClick={addExp} style={{ background: C.gastos, color: "#fff", border: "none", borderRadius: 14, padding: "13px", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>✅ Añadir gasto</button>
                    </Card>
                )}
                <div style={{ fontWeight: 900, fontSize: 14, color: tx }}>
                    {filterCat ? `${CATS[filterCat].icon} ${filterCat}` : "Historial"}
                    <span style={{ fontSize: 12, color: mu, fontWeight: 600, marginLeft: 6 }}>({filtered.length})</span>
                </div>
                {filtered.map(e => (
                    <Card key={e.id} dark={dark} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 14, background: e.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{e.icon}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 14, color: tx }}>{e.desc}</div>
                            <div style={{ fontSize: 12, color: mu, marginTop: 1 }}>{e.cat} · {e.date}</div>
                        </div>
                        <div style={{ fontWeight: 900, fontSize: 14, color: e.color, marginRight: 6 }}>-{e.amount.toFixed(2)}€</div>
                        <button onClick={() => setExpenses(p => p.filter(x => x.id !== e.id))} style={{ background: "none", border: "none", cursor: "pointer" }}>
                            <Trash2 size={15} color={dark ? "rgba(255,255,255,.2)" : "#D1D5DB"} />
                        </button>
                    </Card>
                ))}
            </div>
            {openLimits && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 100, display: "flex", alignItems: "flex-end", backdropFilter: "blur(2px)" }} onClick={() => setOpenLimits(false)}>
                    <div style={{ background: dark ? "#1e1e1e" : "#fff", width: "100%", borderRadius: "28px 28px 0 0", padding: "8px 24px 40px", boxShadow: "0 -4px 20px rgba(0,0,0,.1)" }} onClick={e => e.stopPropagation()}>
                        <div style={{ width: 40, height: 4, background: dark ? "rgba(255,255,255,.1)" : "#E5E7EB", borderRadius: 2, margin: "12px auto 20px" }} />
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                            <div 
                                onClick={() => setCfgActive(!cfgActive)}
                                style={{ 
                                    fontSize: 24, padding: 10, 
                                    background: cfgActive ? C.gastos + "22" : (dark ? "rgba(255,255,255,.05)" : "#F3F4F6"), 
                                    borderRadius: 16, cursor: "pointer", transition: "all .3s ease",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    border: cfgActive ? `2px solid ${C.gastos}44` : "2px solid transparent"
                                }}
                            >
                                <span style={{ filter: cfgActive ? "none" : "grayscale(1) opacity(0.5)" }}>🔔</span>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 900, fontSize: 17, color: tx, display: "flex", alignItems: "center", gap: 8 }}>
                                    Límites de gasto 
                                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 99, background: cfgActive ? "#22C55E" : mu, color: "#fff" }}>
                                        {cfgActive ? "ACTIVO" : "OFF"}
                                    </span>
                                </div>
                                <div style={{ fontSize: 12, color: mu, marginTop: 2, lineHeight: 1.3 }}>
                                    {cfgActive ? "Te avisaremos al acercarte al límite." : "La alarma está desactivada ahora."}
                                </div>
                            </div>
                        </div>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24, opacity: cfgActive ? 1 : 0.5, pointerEvents: cfgActive ? "auto" : "none", transition: "opacity .3s" }}>
                            <div><div style={{ fontSize: 12, fontWeight: 700, color: tx, marginBottom: 6, marginLeft: 4 }}>Presupuesto Diario (€)</div><Inp type="number" value={cfgD} onChange={(e: ChangeEvent<HTMLInputElement>) => setCfgD(e.target.value)} placeholder="Ej: 50" dark={dark} /></div>
                            <div><div style={{ fontSize: 12, fontWeight: 700, color: tx, marginBottom: 6, marginLeft: 4 }}>Presupuesto Semanal (€)</div><Inp type="number" value={cfgS} onChange={(e: ChangeEvent<HTMLInputElement>) => setCfgS(e.target.value)} placeholder="Ej: 150" dark={dark} /></div>
                            <div><div style={{ fontSize: 12, fontWeight: 700, color: tx, marginBottom: 6, marginLeft: 4 }}>Presupuesto Mensual (€)</div><Inp type="number" value={cfgM} onChange={(e: ChangeEvent<HTMLInputElement>) => setCfgM(e.target.value)} placeholder="Ej: 600" dark={dark} /></div>
                        </div>

                        <button onClick={() => { if(cfgActive) saveLimits(); else setOpenLimits(false); }} style={{ width: "100%", padding: "16px", borderRadius: 16, background: cfgActive ? C.gastos : mu, color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: "pointer", boxShadow: cfgActive ? `0 6px 18px ${C.gastos}44` : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                            <Check size={18} /> {cfgActive ? "Guardar límites" : "Cerrar"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── BITÁCORA ────────────────────────────────────────────
const BitacoraScreen: FC<{
    onBack: () => void; trips: Trip[]; setTrips: (fn: (p: Trip[]) => Trip[]) => void; dark: boolean;
    isPro: boolean; onShowPro: () => void;
}> = ({ onBack, trips, setTrips, dark, isPro, onShowPro }) => {
    const [selTripId, setSelTripId] = useState<string | null>((trips.find(t => t.active) || trips[0])?.id || null);
    const [bitTxt, setBitTxt] = useState("");
    const [bitCoords, setBitCoords] = useState<{ lat: number, lng: number } | null>(null);
    const [gpsLoad, setGpsLoad] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const selTrip = trips.find(t => t.id === selTripId) || null;
    const entries = selTrip?.bitacora || [];
    const cardBg = dark ? "#1e1e1e" : "#fff";
    const tx = dark ? "#f0f0f0" : "#111";
    const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const getGPS = () => {
        if (!navigator.geolocation) return;
        setGpsLoad(true);
        navigator.geolocation.getCurrentPosition(p => {
            setBitCoords({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) });
            setGpsLoad(false);
        }, () => setGpsLoad(false), { timeout: 8000 });
    };

    const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]; if (!file || !selTripId) return;
        const r = new FileReader();
        r.onload = ev => {
            const d = new Date(), ts = `${d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })} · ${d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
            setTrips(p => p.map(t => t.id === selTripId ? { ...t, bitacora: [{ id: uid(), texto: "", foto: ev.target?.result as string, fecha: ts, coords: null }, ...t.bitacora] } : t));
        };
        r.readAsDataURL(file); e.target.value = "";
    };

    const addEntry = () => {
        if ((!bitTxt.trim() && !bitCoords) || !selTripId) return;
        const d = new Date(), ts = `${d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" })} · ${d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
        setTrips(p => p.map(t => t.id === selTripId ? { ...t, bitacora: [{ id: uid(), texto: bitTxt.trim(), foto: null, fecha: ts, coords: bitCoords }, ...t.bitacora] } : t));
        setBitTxt(""); setBitCoords(null);
    };

    const exportPDF = () => {
        if (!isPro) { onShowPro(); return; }
        if (!selTrip) return;
        const rows = entries.map(e => {
            const coordStr = e.coords ? ` · 📍 ${e.coords.lat}, ${e.coords.lng}` : "";
            const imgHtml = e.foto ? `<img src="${e.foto}" style="width:100%;max-height:300px;object-fit:cover;border-radius:10px;margin-bottom:10px"/>` : "";
            return `<div style="border-bottom:1px solid #eee;padding:15px;page-break-inside:avoid">
                <div style="font-size:11px;color:#999;margin-bottom:5px">${e.fecha}${coordStr}</div>
                ${imgHtml}
                <div style="font-size:14px;line-height:1.5;color:#333">${e.texto}</div>
            </div>`;
        }).join("");
        const html = `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:30px;max-width:800px;margin:auto}h1{color:${C.bitacora};margin-bottom:5px}p{color:#666;font-size:12px}</style></head><body><h1>📓 Bitácora: ${selTrip.name}</h1><p>Fecha de viaje: ${selTrip.date}</p>${rows}<script>window.onload=()=>window.print()<\/script></body></html>`;
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = `bitacora-${selTrip.name}.html`; a.click();
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Bitácora" onBack={onBack} accent={C.bitacora} dark={dark} right={
                <button onClick={exportPDF} style={{ width: 38, height: 38, borderRadius: "50%", background: dark ? "#2a2a2a" : "#fff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,.1)", position: "relative" }}>
                    <FileDown size={18} color={dark ? "#ccc" : "#555"} />
                    {!isPro && <Lock size={8} color="#F5A623" style={{ position: "absolute", bottom: 6, right: 6 }} />}
                </button>
            } />
            <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", WebkitOverflowScrolling: "touch", padding: "16px 16px 180px", display: "flex", flexDirection: "column", gap: 18, boxSizing: "border-box" }}>
                {trips.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 4 }}>
                        {trips.map(t => {
                            const active = selTripId === t.id;
                            return (
                                <button key={t.id} onClick={() => setSelTripId(t.id)}
                                    style={{
                                        padding: "10px 12px", borderRadius: 16, fontSize: 13, fontWeight: 800,
                                        border: active ? `2px solid ${C.bitacora}` : `1px solid ${dark ? "rgba(255,255,255,.08)" : "#E5E7EB"}`,
                                        background: active ? `linear-gradient(135deg, ${C.bitacora}, #4a1a7a)` : (dark ? "rgba(255,255,255,0.03)" : "#fff"),
                                        color: active ? "#fff" : (dark ? "rgba(255,255,255,.6)" : "#555"), cursor: "pointer",
                                        display: "flex", alignItems: "center", gap: 10, transition: "all .2s ease",
                                        boxShadow: active ? `0 4px 10px ${C.bitacora}22` : "none",
                                        textAlign: "left"
                                    }}>
                                    <span style={{ fontSize: 20 }}>{t.emoji}</span>
                                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.name}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {selTrip ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div style={{ background: cardBg, borderRadius: 28, overflow: "hidden", boxShadow: dark ? "0 4px 24px rgba(0,0,0,.4)" : "0 4px 20px rgba(0,0,0,.06)", border: dark ? "1px solid rgba(255,255,255,.1)" : "1px solid #F3F4F6" }}>
                            <div style={{ background: `linear-gradient(135deg,${C.bitacora},#4a1a7a)`, padding: "18px 24px", display: "flex", alignItems: "center", gap: 14 }}>
                                <div style={{ fontSize: 24, background: "rgba(255,255,255,.15)", width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>📓</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ color: "#fff", fontWeight: 900, fontSize: 17, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{selTrip.name}</div>
                                    <div style={{ color: "rgba(255,255,255,.6)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{entries.length} ENTRADAS</div>
                                </div>
                            </div>
                            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
                                <Txa value={bitTxt} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setBitTxt(e.target.value)} rows={4} placeholder="Escribe algo para recordar..." dark={dark} style={{ minHeight: 110, padding: 16, borderRadius: 20, fontSize: 15, background: dark ? "rgba(255,255,255,0.03)" : "#F9FAFB", border: "none" }} />
                                <div style={{ display: "flex", gap: 10 }}>
                                    <button onClick={getGPS} style={{ flex: 1, height: 48, background: bitCoords ? "#22C55E" : (dark ? "rgba(255,255,255,0.08)" : "#F3F4F6"), color: bitCoords ? "#fff" : (dark ? "#ccc" : "#444"), border: "none", borderRadius: 16, fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .2s" }}>
                                        <MapPin size={18} /> {gpsLoad ? "..." : bitCoords ? "Ubicado" : "GPS"}
                                    </button>
                                    <label style={{ flex: 1, height: 48, background: dark ? "rgba(255,255,255,0.08)" : "#F3F4F6", color: dark ? "#ccc" : "#444", border: "none", borderRadius: 16, fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .2s" }}>
                                        <Camera size={18} /> Foto
                                        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
                                    </label>
                                </div>
                                <button onClick={addEntry} style={{ height: 54, background: `linear-gradient(135deg, ${C.bitacora}, #4a1a7a)`, color: "#fff", border: "none", borderRadius: 20, fontWeight: 900, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 8px 24px ${C.bitacora}44`, marginTop: 4 }}>
                                    Guardar entrada
                                </button>
                            </div>
                        </div>

                        {entries.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "40px 20px", color: mu }}>
                                <div style={{ fontSize: 54, marginBottom: 12 }}>📔</div>
                                <div style={{ fontWeight: 900, fontSize: 16, color: tx }}>Sin momentos aún</div>
                                <div style={{ fontSize: 13, marginTop: 4 }}>Tu diario de ruta está listo para ser escrito.</div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                {entries.map((e, idx) => (
                                    <div key={e.id} style={{ display: "flex", gap: 14 }}>
                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 16 }}>
                                            <div style={{ width: 12, height: 12, borderRadius: "50%", background: C.bitacora, boxShadow: `0 0 10px ${C.bitacora}66`, marginTop: 6 }} />
                                            {idx < entries.length - 1 && <div style={{ width: 2, flex: 1, background: dark ? "rgba(255,255,255,.08)" : "#E5E7EB", marginTop: 4 }} />}
                                        </div>
                                        <div style={{ flex: 1, background: cardBg, borderRadius: 24, overflow: "hidden", boxShadow: dark ? "0 4px 14px rgba(0,0,0,.3)" : "0 2px 10px rgba(0,0,0,0.04)", border: dark ? "1px solid rgba(255,255,255,.05)" : "none", marginBottom: 8 }}>
                                            {e.foto && <img src={e.foto} alt="" style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }} />}
                                            <div style={{ padding: 18 }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                                                    <span style={{ fontSize: 12, color: mu, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}><Clock size={13} /> {e.fecha}</span>
                                                    <button onClick={() => setTrips(p => p.map(t => t.id === selTripId ? { ...t, bitacora: t.bitacora.filter(x => x.id !== e.id) } : t))} style={{ background: dark ? "rgba(255,255,255,.05)" : "#F3F4F6", border: "none", width: 28, height: 28, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Trash2 size={14} color={dark ? "#D1D5DB" : "#9CA3AF"} /></button>
                                                </div>
                                                {e.texto && <p style={{ fontSize: 15, color: dark ? "rgba(255,255,255,.9)" : "#374151", lineHeight: 1.6, margin: 0 }}>{e.texto}</p>}
                                                {e.coords && <div style={{ fontSize: 12, color: C.spots, marginTop: 12, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>📍 {e.coords.lat}, {e.coords.lng}</div>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.7 }}>
                        <div style={{ fontSize: 60 }}>☁️</div>
                        <div style={{ color: mu, fontWeight: 800, marginTop: 10 }}>Selecciona un viaje arriba</div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── SPOTS ───────────────────────────────────────────────
const SpotsScreen: FC<{ onBack: () => void, isPro: boolean, onShowPro: () => void, dark: boolean }> = ({ onBack, isPro, onShowPro, dark }) => {
    const [spots, setSpots] = useState<Spot[]>(SEED_SPOTS);
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [expSpot, setExpSpot] = useState<string | null>(null);
    const [fn, setFn] = useState(""); const [fl, setFl] = useState(""); const [fTipo, setFTipo] = useState("Libre");
    const [fAgua, setFAgua] = useState(false); const [fElec, setFElec] = useState(false);
    const [fNotas, setFNotas] = useState(""); const [fStars, setFStars] = useState(5);
    const [fTag, setFTag] = useState(""); const [fTags, setFTags] = useState<string[]>([]);
    const cardBg = dark ? "#1e1e1e" : "#fff"; const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";
    const TIPOS = ["Libre", "Playa", "Bosque", "Montaña", "Desierto", "Pueblo", "Camping", "Otro"];

    const reset = () => { setFn(""); setFl(""); setFTipo("Libre"); setFAgua(false); setFElec(false); setFNotas(""); setFStars(5); setFTag(""); setFTags([]); setEditId(null); };
    const openEdit = (s: Spot) => { setFn(s.name); setFl(s.loc); setFTipo(s.tipo); setFAgua(s.agua); setFElec(s.elec); setFNotas(s.notas); setFStars(s.stars); setFTags(s.tags); setEditId(s.id); setOpen(true); };
    const save = () => {
        if (!fn.trim()) return;
        if (editId) setSpots(p => p.map(s => s.id === editId ? { ...s, name: fn.trim(), loc: fl.trim(), tipo: fTipo, agua: fAgua, elec: fElec, notas: fNotas, stars: fStars, tags: fTags } : s));
        else setSpots(p => [{ id: uid(), name: fn.trim(), loc: fl.trim(), tipo: fTipo, agua: fAgua, elec: fElec, notas: fNotas, stars: fStars, tags: fTags, foto: null }, ...p]);
        reset(); setOpen(false);
    };
    const handlePhoto = (e: ChangeEvent<HTMLInputElement>, id: string) => {
        if (!isPro) { onShowPro(); return; }
        const file = e.target.files?.[0]; if (!file) return;
        const r = new FileReader(); r.onload = ev => setSpots(p => p.map(s => s.id === id ? { ...s, foto: ev.target?.result as string } : s)); r.readAsDataURL(file); e.target.value = "";
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Mis Spots" onBack={onBack} accent={C.spots} dark={dark}
                right={<AddBtn onClick={() => { reset(); setOpen(true); }} color={C.spots} />} />
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12 }}>
                {open && (
                    <Card dark={dark} style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 900, fontSize: 15, color: tx }}>{editId ? "✏️ Editar" : "📍 Nuevo spot"}</span>
                            <button onClick={() => { setOpen(false); reset(); }} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={18} color={mu} /></button>
                        </div>
                        <Inp value={fn} onChange={(e: ChangeEvent<HTMLInputElement>) => setFn(e.target.value)} placeholder="Nombre…" dark={dark} />
                        <Inp value={fl} onChange={(e: ChangeEvent<HTMLInputElement>) => setFl(e.target.value)} placeholder="Ubicación…" dark={dark} />
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {TIPOS.map(t => (
                                <button key={t} onClick={() => setFTipo(t)} style={{ padding: "5px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, border: "2px solid", cursor: "pointer", borderColor: fTipo === t ? C.spots : dark ? "rgba(255,255,255,.12)" : "#E5E7EB", background: fTipo === t ? C.spots : "transparent", color: fTipo === t ? "#fff" : mu }}>{TIPO_ICONS[t] || "📍"} {t}</button>
                            ))}
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                            {([{ k: "agua", icon: "💧", label: "Agua", v: fAgua, fn: () => setFAgua(x => !x) }, { k: "elec", icon: "⚡", label: "Electricidad", v: fElec, fn: () => setFElec(x => !x) }] as { k: string, icon: string, label: string, v: boolean, fn: () => void }[]).map(s => (
                                <button key={s.k} onClick={s.fn} style={{ flex: 1, padding: "10px", borderRadius: 14, border: `2px solid ${s.v ? "#22C55E" : dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`, background: s.v ? "#F0FDF4" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                                    <span style={{ fontSize: 16 }}>{s.icon}</span>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: s.v ? "#22C55E" : mu }}>{s.label}</span>
                                    {s.v && <Check size={12} color="#22C55E" />}
                                </button>
                            ))}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 12, color: mu }}>Valoración:</span><StarRow n={fStars} onSet={setFStars} /></div>
                        <div style={{ display: "flex", gap: 8 }}>
                            <Inp value={fTag} onChange={(e: ChangeEvent<HTMLInputElement>) => setFTag(e.target.value)} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter" && fTag.trim()) { setFTags(p => [...p, fTag.trim()]); setFTag(""); } }} placeholder="Etiqueta…" dark={dark} style={{ flex: 1 }} />
                            <button onClick={() => { if (fTag.trim()) { setFTags(p => [...p, fTag.trim()]); setFTag(""); } }} style={{ background: C.spots, color: "#fff", border: "none", borderRadius: 10, padding: "8px 14px", fontWeight: 900, cursor: "pointer" }}>+</button>
                        </div>
                        {fTags.length > 0 && <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{fTags.map(t => <span key={t} style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: C.spots + "22", color: C.spots, cursor: "pointer" }} onClick={() => setFTags(p => p.filter(x => x !== t))}>🏷 {t} ×</span>)}</div>}
                        <Txa value={fNotas} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setFNotas(e.target.value)} rows={3} placeholder="Notas, acceso, consejos…" dark={dark} />
                        <button onClick={save} style={{ background: C.spots, color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>✅ {editId ? "Guardar cambios" : "Guardar spot"}</button>
                    </Card>
                )}
                {spots.map(s => {
                    const isE = expSpot === s.id;
                    return (
                        <Card key={s.id} dark={dark} style={{ flexShrink: 0, overflow: "hidden", outline: isE ? `2px solid ${C.spots}66` : "none", transition: "outline 0.2s" }}>
                            {s.foto && isE && <img src={s.foto} alt="" style={{ width: "100%", height: 130, objectFit: "cover", display: "block" }} />}
                            <div style={{ padding: "12px 14px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div style={{ width: 44, height: 44, borderRadius: 14, background: C.spots + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{TIPO_ICONS[s.tipo] || "📍"}</div>
                                    <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => setExpSpot(isE ? null : s.id)}>
                                        <div style={{ fontWeight: 900, fontSize: 14, color: tx, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                                        <div style={{ fontSize: 11, color: mu, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.loc}</div>
                                        <div style={{ marginTop: 3, display: "flex", alignItems: "center", gap: 4 }}>
                                            <StarRow n={s.stars} />
                                            {s.tipo && <span style={{ fontSize: 9, fontWeight: 800, color: C.spots, background: C.spots + "18", padding: "2px 6px", borderRadius: 99, textTransform: "uppercase", letterSpacing: .4 }}>{s.tipo}</span>}
                                            {s.agua && <span style={{ fontSize: 9, fontWeight: 800, color: "#22C55E", background: "#F0FDF4", padding: "2px 6px", borderRadius: 99 }}>💧</span>}
                                            {s.elec && <span style={{ fontSize: 9, fontWeight: 800, color: "#F59E0B", background: "#FFFBEB", padding: "2px 6px", borderRadius: 99 }}>⚡</span>}
                                        </div>
                                    </div>
                                    <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                                        <button onClick={() => openEdit(s)} style={{ width: 30, height: 30, borderRadius: 8, background: C.spots + "18", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Edit2 size={13} color={C.spots} /></button>
                                        <button onClick={() => setSpots(p => p.filter(x => x.id !== s.id))} style={{ width: 30, height: 30, borderRadius: 8, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Trash2 size={13} color="#EF4444" /></button>
                                    </div>
                                </div>
                                {isE && (
                                    <div style={{ marginTop: 12, paddingTop: 14, borderTop: `2px solid ${dark ? "rgba(255,255,255,.06)" : "#F3F4F6"}` }}>
                                        {s.tags.length > 0 && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>{s.tags.map(t => <span key={t} style={{ fontSize: 10, fontWeight: 900, background: C.spots, color: "#fff", padding: "4px 10px", borderRadius: 12, letterSpacing: 0.5, boxShadow: `0 2px 6px ${C.spots}66` }}># {t}</span>)}</div>}
                                        {s.notas && <p style={{ fontSize: 13, color: tx, fontWeight: 500, lineHeight: 1.5, margin: "0 0 14px", background: dark ? "rgba(255,255,255,0.03)" : "#F9FAFB", padding: "10px 14px", borderRadius: 12, border: dark ? "1px solid rgba(255,255,255,0.05)" : "1px solid #E5E7EB" }}>{s.notas}</p>}
                                        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px", borderRadius: 12, background: dark ? "rgba(255,255,255,.08)" : "#E0F2FE", fontSize: 13, fontWeight: 800, color: dark ? "#BAE6FD" : C.spots, cursor: "pointer", transition: "all 0.2s" }}>
                                            <Camera size={15}/> Añadir foto{!isPro && <Lock size={12} color="#F5A623" />}
                                            <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => handlePhoto(e, s.id)} />
                                        </label>
                                    </div>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

// ─── SEGURIDAD ───────────────────────────────────────────
const SeguridadScreen: FC<{
    onBack: () => void, dark: boolean,
    checklist: ChecklistItem[], setChecklist: (v: ChecklistItem[] | ((p: ChecklistItem[]) => ChecklistItem[])) => void
}> = ({ onBack, dark, checklist, setChecklist }) => {
    const [tab, setTab] = useState("checklist");
    const [sR, setSR] = useState(0); const [sP, setSP] = useState(0);
    const [newItem, setNewItem] = useState(""); const [showAdd, setShowAdd] = useState(false);
    const [editId, setEditId] = useState<number | null>(null); const [editTxt, setEditTxt] = useState("");
    const done = checklist.filter(i => i.done).length;
    const gc = (v: number) => Math.abs(v) < 5 ? "#22C55E" : Math.abs(v) < 12 ? "#F5A623" : "#EF4444";
    const cardBg = dark ? "#1e1e1e" : "#fff"; const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const Bubble: FC<{ val: number, l: string, r: string }> = ({ val, l, r }) => (
        <div style={{ marginBottom: 14 }}>
            <div style={{ position: "relative", height: 44, borderRadius: 99, overflow: "hidden", background: "rgba(255,255,255,.12)", border: "2px solid rgba(255,255,255,.2)" }}>
                <div style={{ position: "absolute", top: 0, left: "50%", width: 1, height: "100%", background: "rgba(255,255,255,.3)", transform: "translateX(-50%)" }} />
                <div style={{ position: "absolute", top: "50%", width: 36, height: 36, borderRadius: "50%", background: gc(val), boxShadow: `0 0 20px ${gc(val)}99`, transform: "translate(-50%,-50%)", left: `calc(50% + ${Math.max(-43, Math.min(43, val * 2.1))}%)` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,.5)" }}><span>← {l}</span><span>{r} →</span></div>
        </div>
    );

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Seguridad" onBack={onBack} accent={C.seguridad} dark={dark} />
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", gap: 8 }}>
                    {[{ id: "checklist", l: "✅ Checklist" }, { id: "inclinometro", l: "📡 Inclinómetro" }].map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "12px", borderRadius: 20, fontWeight: 900, fontSize: 13, border: "none", cursor: "pointer", background: tab === t.id ? C.seguridad : cardBg, color: tab === t.id ? "#fff" : mu, boxShadow: tab === t.id ? "0 4px 14px rgba(27,79,114,0.35)" : "none" }}>{t.l}</button>
                    ))}
                </div>
                {tab === "checklist" && (
                    <>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 900, color: tx, fontSize: 15 }}>Checklist furgoneta</span>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontWeight: 900, fontSize: 14, color: C.viajes }}>{done}/{checklist.length}</span>
                                <AddBtn onClick={() => setShowAdd(s => !s)} color={C.viajes} size={28} />
                            </div>
                        </div>
                        <ProgressBar pct={checklist.length > 0 ? Math.round(done / checklist.length * 100) : 0} color={C.viajes} />
                        {showAdd && (
                            <Card dark={dark} style={{ padding: 12, display: "flex", gap: 8 }}>
                                <Inp value={newItem} onChange={(e: ChangeEvent<HTMLInputElement>) => setNewItem(e.target.value)} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter" && newItem.trim()) { setChecklist(p => [...p, { id: Date.now(), l: newItem.trim(), done: false }]); setNewItem(""); setShowAdd(false); } }} placeholder="Añadir algo..." autoFocus dark={dark} style={{ flex: 1 }} />
                                <button onClick={() => { if (newItem.trim()) { setChecklist(p => [...p, { id: Date.now(), l: newItem.trim(), done: false }]); setNewItem(""); setShowAdd(false); } }} style={{ background: C.viajes, color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontWeight: 900, cursor: "pointer" }}>+</button>
                            </Card>
                        )}
                        {checklist.map(it => (
                            <Card key={it.id} dark={dark} style={{ padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                                <button onClick={() => setChecklist(p => p.map(i => i.id === it.id ? { ...i, done: !i.done } : i))} style={{ width: 28, height: 28, borderRadius: 8, background: it.done ? C.viajes : dark ? "#333" : "#EEE", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "none", cursor: "pointer", transition: "background .2s" }}>
                                    {it.done && <Check size={14} color="#fff" />}
                                </button>
                                {editId === it.id
                                    ? <input autoFocus value={editTxt} onChange={(e: ChangeEvent<HTMLInputElement>) => setEditTxt(e.target.value)} onBlur={() => { setChecklist(p => p.map(i => i.id === editId ? { ...i, l: editTxt.trim() || i.l } : i)); setEditId(null); }} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") { setChecklist(p => p.map(i => i.id === editId ? { ...i, l: editTxt.trim() || i.l } : i)); setEditId(null); } }} style={{ flex: 1, border: "none", borderBottom: `2px solid ${C.viajes}`, outline: "none", fontSize: 14, fontWeight: 600, color: tx, background: "transparent", padding: "2px 0" }} />
                                    : <span onClick={() => { setEditId(it.id); setEditTxt(it.l); }} style={{ flex: 1, fontWeight: 600, fontSize: 14, color: it.done ? tx : mu, cursor: "pointer", opacity: it.done ? 0.6 : 1, textDecoration: it.done ? "line-through" : "none" }}>{it.l}</span>
                                }
                                <div style={{ display: "flex", gap: 8, opacity: 0.5 }}>
                                    <button onClick={() => { setEditId(it.id); setEditTxt(it.l); }} style={{ background: "none", border: "none", cursor: "pointer" }}><Edit2 size={13} color={mu} /></button>
                                    <button onClick={() => setChecklist(p => p.filter(i => i.id !== it.id))} style={{ background: "none", border: "none", cursor: "pointer" }}><Trash2 size={13} color={mu} /></button>
                                </div>
                            </Card>
                        ))}
                    </>
                )}
                {tab === "inclinometro" && (
                    <div style={{ background: `linear-gradient(135deg,${C.seguridad},#0d2b40)`, borderRadius: 24, padding: 20 }}>
                        <div style={{ color: "#fff", fontWeight: 900, fontSize: 16, marginBottom: 16 }}>📡 Inclinómetro</div>
                        <div style={{ color: "rgba(255,255,255,.6)", fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>LATERAL</div>
                        <Bubble val={sR} l="Izq" r="Der" />
                        <div style={{ color: "rgba(255,255,255,.6)", fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: 2, margin: "8px 0 8px" }}>FRONTAL</div>
                        <Bubble val={sP} l="Atrás" r="Adelante" />
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
                            {([{ lb: "Lateral", v: sR }, { lb: "Frontal", v: sP }] as { lb: string, v: number }[]).map(({ lb, v }) => (
                                <div key={lb} style={{ background: "rgba(255,255,255,.1)", borderRadius: 16, padding: 12, textAlign: "center" }}>
                                    <div style={{ color: "rgba(255,255,255,.6)", fontSize: 10, fontWeight: 700 }}>{lb}</div>
                                    <div style={{ color: "#fff", fontWeight: 900, fontSize: 26 }}>{v > 0 ? "+" : ""}{v.toFixed(1)}°</div>
                                    <div style={{ fontSize: 10, fontWeight: 800, color: gc(v) }}>{Math.abs(v) < 5 ? "✓ OK" : Math.abs(v) < 12 ? "⚠ Atención" : "⛔ Alto"}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ borderTop: "1px solid rgba(255,255,255,.1)", marginTop: 16, paddingTop: 16 }}>
                            <div style={{ color: "rgba(255,255,255,.4)", fontSize: 10, textAlign: "center", marginBottom: 12 }}>Simulación</div>
                            <div style={{ color: "rgba(255,255,255,.7)", fontSize: 12, marginBottom: 4 }}>Lateral: {sR.toFixed(1)}°</div>
                            <input type="range" min={-20} max={20} step={.5} value={sR} onChange={e => setSR(+e.target.value)} style={{ width: "100%", marginBottom: 12, accentColor: gc(sR) }} />
                            <div style={{ color: "rgba(255,255,255,.7)", fontSize: 12, marginBottom: 4 }}>Frontal: {sP.toFixed(1)}°</div>
                            <input type="range" min={-20} max={20} step={.5} value={sP} onChange={e => setSP(+e.target.value)} style={{ width: "100%", accentColor: gc(sP) }} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── MI VAN ──────────────────────────────────────────────
const MiVanScreen: FC<{
    onBack: () => void, dark: boolean,
    segNum: string, setSegNum: (n: string) => void, onCall: (info: any) => void
}> = ({ onBack, dark, segNum, setSegNum, onCall }) => {
    const [van, setVan] = useState<Record<string, string>>({ nombre: "La Furgo", marca: "Volkswagen", modelo: "Transporter T6", año: "2019", matricula: "1234 ABC", km: "87.450", deposito: "75", itv: "Oct 2025", seguro: "Mapfre Todo Riesgo", notas: "Cama fija, cocina y paneles solares." });
    const [vanPhoto, setVanPhoto] = useState<string | null>(null);
    const [tab, setTab] = useState("combustible");
    const [ed, setEd] = useState<string | null>(null); const [tmp, setTmp] = useState("");
    const [repostajes, setRepostajes] = useState<Repostaje[]>(SEED_REPOSTAJES);
    const [mants, setMants] = useState<Mantenimiento[]>(SEED_MANT);
    const [showRep, setShowRep] = useState(false); const [showMant, setShowMant] = useState(false);
    const [rL, setRL] = useState(""); const [rP, setRP] = useState(""); const [rK, setRK] = useState("");
    const [mTipo, setMTipo] = useState("Aceite"); const [mDesc, setMDesc] = useState(""); const [mCosto, setMCosto] = useState("");
    const [editSeg, setEditSeg] = useState(false); const [tmpSeg, setTmpSeg] = useState("");
    const photoRef = useRef<HTMLInputElement>(null);
    const cardBg = dark ? "#1e1e1e" : "#fff"; const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const fuel = parseInt(van.deposito) || 0;
    const fc = fuel > 50 ? "#22C55E" : fuel > 20 ? C.gastos : "#EF4444";
    const totalFuel = repostajes.reduce((s, r) => s + r.total, 0);
    const avgC = repostajes.length >= 2 ? (repostajes[0].litros / ((repostajes[0].km - repostajes[repostajes.length - 1].km) || 1) * 100).toFixed(1) : "8.5";
    const pPts = [...repostajes].reverse().map(r => r.precio);
    const minP = Math.min(...pPts); const maxP = Math.max(...pPts); const SH = 200;
    const diff = maxP - minP || 0.01;
    const pad = diff * 0.3; 
    const yMin = minP - pad; const yMax = maxP + pad;
    const spark = pPts.map((p, i) => { 
        const x = (i / (pPts.length - 1 || 1)) * 100; 
        const y = SH - ((p - yMin) / (yMax - yMin)) * SH; 
        return `${i === 0 ? "M" : "L"}${x},${y}`; 
    }).join(" ");

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Mi Van" onBack={onBack} accent={C.van} dark={dark} />
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12 }}>
                {/* Van card */}
                <div style={{ borderRadius: 26, overflow: "hidden", boxShadow: `0 8px 28px ${C.van}44` }}>
                    <div style={{ position: "relative", minHeight: 80, background: vanPhoto ? "#000" : `linear-gradient(135deg,${C.van},#5a100b)` }}>
                        {vanPhoto && <img src={vanPhoto} alt="van" style={{ width: "100%", height: 160, objectFit: "cover", opacity: .75, display: "block" }} />}
                        {vanPhoto && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,.05),rgba(0,0,0,.55))" }} />}
                        {!vanPhoto && <div style={{ height: 12 }} />}
                        <button onClick={() => photoRef.current?.click()} style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,.2)", backdropFilter: "blur(10px)", border: "1.5px solid rgba(255,255,255,.35)", borderRadius: 20, padding: "6px 12px", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, zIndex: 2 }}>
                            <Camera size={12} color="#fff" />{vanPhoto ? "Cambiar" : "📷 Foto"}
                        </button>
                        <input ref={photoRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = ev => setVanPhoto(ev.target?.result as string); r.readAsDataURL(f); } e.target.value = ""; }} />
                    </div>
                    <div style={{ background: `linear-gradient(135deg,${C.van},#7b1a14)`, padding: "14px 18px 18px" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                {ed === "nombre"
                                    ? <input autoFocus value={tmp} onChange={e => setTmp(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { setVan(v => ({ ...v, nombre: tmp })); setEd(null); } }} style={{ background: "rgba(255,255,255,.15)", border: "none", borderBottom: "2px solid #fff", color: "#fff", fontSize: 20, fontWeight: 900, outline: "none", width: "100%", padding: "2px 0" }} />
                                    : <div onClick={() => { setEd("nombre"); setTmp(van.nombre); }} style={{ color: "#fff", fontWeight: 900, fontSize: 20, cursor: "pointer" }}>{van.nombre}</div>
                                }
                                <div style={{ color: "rgba(255,255,255,.75)", fontSize: 12, marginTop: 3 }}>{van.marca} {van.modelo} ({van.año})</div>
                                <div style={{ color: "rgba(255,255,255,.55)", fontSize: 11, marginTop: 1 }}>🔢 {van.matricula}</div>
                            </div>
                            <button onClick={() => { setEd("nombre"); setTmp(van.nombre); }} style={{ background: "rgba(255,255,255,.18)", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <Edit2 size={13} color="#fff" />
                            </button>
                        </div>
                    </div>
                </div>
                {/* Stats */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {([{ icon: "🏎️", val: van.km, label: "Kilómetros", bg: C.gastos + "22" }, { icon: "💧", val: `${van.deposito}L`, label: "Depósito", bg: fc + "22" }, { icon: "📅", val: van.itv, label: "Revisión", bg: dark ? "rgba(255,255,255,.08)" : "#E5E7EB" }, { icon: "🛡️", val: van.seguro || "—", label: "Seguro", bg: dark ? "rgba(255,255,255,.08)" : "#E5E7EB" }] as { icon: string, val: string, label: string, bg: string }[]).map((s, i) => (
                        <Card key={i} dark={dark} style={{ padding: "14px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 40, height: 40, borderRadius: "50%", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{s.icon}</div>
                            <div style={{ minWidth: 0 }}><div style={{ fontWeight: 900, fontSize: 14, color: tx, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.val}</div><div style={{ fontSize: 11, color: mu, marginTop: 1 }}>{s.label}</div></div>
                        </Card>
                    ))}
                </div>
                {/* Tabs */}
                <div style={{ display: "flex", gap: 8 }}>
                    {[{ id: "combustible", l: "⛽ Combustible" }, { id: "mantenimiento", l: "🔧 Mantenimiento" }].map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "11px", borderRadius: 20, fontWeight: 900, fontSize: 12, border: "none", cursor: "pointer", background: tab === t.id ? C.gastos : cardBg, color: tab === t.id ? "#fff" : mu, boxShadow: tab === t.id ? `0 4px 14px ${C.gastos}44` : "none" }}>{t.l}</button>
                    ))}
                </div>
                {tab === "combustible" && (
                    <>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                            <div style={{ background: C.gastos + "18", borderRadius: 18, padding: 16 }}><div style={{ color: C.gastos, fontSize: 11, fontWeight: 900, marginBottom: 4 }}>L/100km medio</div><div style={{ fontWeight: 900, fontSize: 26, color: tx }}>{avgC}</div></div>
                            <div style={{ background: C.gastos + "18", borderRadius: 18, padding: 16 }}><div style={{ color: C.gastos, fontSize: 11, fontWeight: 900, marginBottom: 4 }}>⛽ Total EUR</div><div style={{ fontWeight: 900, fontSize: 26, color: tx }}>{totalFuel.toFixed(0)}</div></div>
                        </div>
                        {pPts.length >= 2 && (
                            <Card dark={dark} style={{ padding: "20px 16px" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
                                    <div style={{ fontWeight: 900, fontSize: 15, color: tx }}>Precio por litro (€)</div>
                                    <div style={{ fontSize: 12, color: mu, fontWeight: 800 }}>{pPts.length} registros</div>
                                </div>
                                <div style={{ display: "flex", gap: 12 }}>
                                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", paddingBottom: 30, width: 44, flexShrink: 0 }}>
                                        <span style={{ fontSize: 10, color: mu, fontWeight: 900, textAlign: "right" }}>{maxP.toFixed(3)}</span>
                                        <span style={{ fontSize: 10, color: mu, fontWeight: 900, textAlign: "right" }}>{yMin.toFixed(3)}</span>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <svg viewBox={`-10 -30 120 ${SH + 60}`} style={{ width: "100%", height: 240, overflow: "visible" }}>
                                            <line x1="0" y1="0" x2="100" y2="0" stroke={dark ? "rgba(255,255,255,.05)" : "#F0F0F0"} strokeWidth="1.2" />
                                            <line x1="0" y1={SH / 2} x2="100" y2={SH / 2} stroke={dark ? "rgba(255,255,255,.05)" : "#F0F0F0"} strokeWidth="1.2" strokeDasharray="5,5" />
                                            <line x1="0" y1={SH} x2="100" y2={SH} stroke={dark ? "rgba(255,255,255,.05)" : "#F0F0F0"} strokeWidth="1.2" />
                                            <path d={`${spark} L100,${SH} L0,${SH} Z`} fill={C.viajes + "12"} />
                                            <path d={spark} fill="none" stroke={C.viajes} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                                            {pPts.map((p, i) => {
                                                const x = (i / (pPts.length - 1 || 1)) * 100;
                                                const y = SH - ((p - yMin) / (yMax - yMin)) * SH;
                                                const isMax = p === maxP; const isMin = p === minP;
                                                return (
                                                    <g key={i}>
                                                        <circle cx={x} cy={y} r="7" fill={dark ? "#1e1e1e" : "#fff"} stroke={C.viajes} strokeWidth="3.5" />
                                                        {(isMax || isMin) && (
                                                            <g>
                                                                <rect x={x - 22} y={y - 32} width="44" height="20" rx="10" fill={isMax ? "#EF4444" : C.viajes} />
                                                                <text x={x} y={y - 18} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{p.toFixed(3)}</text>
                                                            </g>
                                                        )}
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
                                            {[...repostajes].reverse().map(r => <span key={r.id} style={{ fontSize: 10, color: mu, fontWeight: 800 }}>{r.date.split("/").slice(0, 2).join("/")}</span>)}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ fontWeight: 900, fontSize: 13, color: tx }}>Últimos repostajes</div>
                            <AddBtn onClick={() => setShowRep(s => !s)} color={C.gastos} size={30} />
                        </div>
                        {showRep && (
                            <Card dark={dark} style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <Inp type="number" value={rL} onChange={(e: ChangeEvent<HTMLInputElement>) => setRL(e.target.value)} placeholder="Litros" dark={dark} style={{ flex: 1, minWidth: 0 }} />
                                    <Inp type="number" step="0.001" value={rP} onChange={(e: ChangeEvent<HTMLInputElement>) => setRP(e.target.value)} placeholder="€/L" dark={dark} style={{ flex: 1, minWidth: 0 }} />
                                </div>
                                <Inp type="number" value={rK} onChange={(e: ChangeEvent<HTMLInputElement>) => setRK(e.target.value)} placeholder="Kilómetros actuales" dark={dark} />
                                <button onClick={() => { const l = parseFloat(rL), p = parseFloat(rP), k = parseInt(rK); if (isNaN(l) || isNaN(p)) return; const total = +(l * p).toFixed(2); const d = new Date(); setRepostajes(prev => [{ id: uid(), litros: l, precio: p, total, km: k || 0, date: `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` }, ...prev]); setRL(""); setRP(""); setRK(""); setShowRep(false); }} style={{ background: C.gastos, color: "#fff", border: "none", borderRadius: 14, padding: "12px", fontWeight: 900, fontSize: 13, cursor: "pointer" }}>✅ Guardar repostaje</button>
                            </Card>
                        )}
                        {repostajes.map(r => (
                            <Card key={r.id} dark={dark} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 14, background: C.gastos + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>⛽</div>
                                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14, color: tx }}>{r.litros}L — {r.precio.toFixed(3)} €/L</div><div style={{ fontSize: 12, color: mu, marginTop: 1 }}>{r.date}{r.km ? ` · ${r.km.toLocaleString()} km` : ""}</div></div>
                                <div style={{ fontWeight: 900, fontSize: 14, color: C.gastos }}>{r.total.toFixed(2)} €</div>
                            </Card>
                        ))}
                    </>
                )}
                {tab === "mantenimiento" && (
                    <>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ fontWeight: 900, fontSize: 13, color: tx }}>Historial</div>
                            <AddBtn onClick={() => setShowMant(s => !s)} color={C.van} size={30} />
                        </div>
                        {showMant && (
                            <Card dark={dark} style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                    {["Aceite", "Filtros", "Frenos", "Neumáticos", "Otros"].map(t => (
                                        <button key={t} onClick={() => setMTipo(t)} style={{ padding: "6px 12px", borderRadius: 99, fontSize: 12, fontWeight: 700, border: "2px solid", cursor: "pointer", borderColor: mTipo === t ? C.van : dark ? "rgba(255,255,255,.12)" : "#E5E7EB", background: mTipo === t ? C.van : "transparent", color: mTipo === t ? "#fff" : mu }}>{t}</button>
                                    ))}
                                </div>
                                <Inp value={mDesc} onChange={(e: ChangeEvent<HTMLInputElement>) => setMDesc(e.target.value)} placeholder="Descripción…" dark={dark} />
                                <Inp type="number" value={mCosto} onChange={(e: ChangeEvent<HTMLInputElement>) => setMCosto(e.target.value)} placeholder="Coste €" dark={dark} />
                                <button onClick={() => { if (!mDesc.trim()) return; const d = new Date(); setMants(prev => [{ id: uid(), tipo: mTipo, desc: mDesc.trim(), km: parseInt(van.km.replace(/\./g, "")) || 0, date: `${d.toLocaleDateString("es-ES", { month: "short", year: "numeric" })}`, costo: parseFloat(mCosto) || 0 }, ...prev]); setMDesc(""); setMCosto(""); setShowMant(false); }} style={{ background: C.van, color: "#fff", border: "none", borderRadius: 14, padding: "12px", fontWeight: 900, fontSize: 13, cursor: "pointer" }}>✅ Guardar</button>
                            </Card>
                        )}
                        {mants.map(m => (
                            <Card key={m.id} dark={dark} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 14, background: C.van + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Wrench size={18} color={C.van} /></div>
                                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14, color: tx }}>{m.desc}</div><div style={{ fontSize: 12, color: mu, marginTop: 1 }}>{m.tipo} · {m.date} · {m.km.toLocaleString()} km</div></div>
                                {m.costo > 0 && <div style={{ fontWeight: 900, fontSize: 13, color: tx }}>€{m.costo}</div>}
                            </Card>
                        ))}
                    </>
                )}
                {/* Emergency */}
                <div style={{ height: 1, background: dark ? "rgba(255,255,255,.06)" : "#E5E7EB", margin: "4px 0" }} />
                <button onClick={() => onCall({ label: "Asistencia seguro", sub: van.seguro || "Tu compañía", icon: "🛻", color: C.gastos, num: segNum || "900 000 000" })}
                    style={{ background: `linear-gradient(135deg,${C.docs},#7b1a14)`, borderRadius: 22, padding: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", border: "none", cursor: "pointer", color: "#fff", width: "100%", boxShadow: `0 6px 20px ${C.docs}44` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Phone size={20} color="#fff" /></div>
                        <div style={{ textAlign: "left" }}><div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.2 }}>Llamar a Asistencia</div><div style={{ fontSize: 12, opacity: .75, marginTop: 2 }}>{segNum ? `📞 ${segNum}` : "Añadir número"}</div></div>
                    </div>
                    <ChevronRight size={16} color="rgba(255,255,255,.6)" />
                </button>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {([{ label: "Emergencias", sub: "Policía · Bomberos", icon: "🚨", color: C.docs, num: "112" }, { label: "DGT Info", sub: "Estado carreteras", icon: "🛣️", color: C.seguridad, num: "900123505" }] as { label: string, sub: string, icon: string, color: string, num: string }[]).map(e => (
                        <button key={e.num} onClick={() => onCall(e)} style={{ background: cardBg, borderRadius: 18, padding: 14, display: "flex", flexDirection: "column", gap: 10, border: `2px solid ${e.color}22`, cursor: "pointer", textAlign: "left", boxShadow: dark ? "0 1px 6px rgba(0,0,0,.3)" : "0 1px 6px rgba(0,0,0,.05)" }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: e.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{e.icon}</div>
                            <div style={{ fontWeight: 900, fontSize: 12, color: tx }}>{e.label}</div>
                            <div style={{ fontSize: 10, color: mu }}>{e.sub}</div>
                        </button>
                    ))}
                </div>
                {/* Edit fields */}
                <div style={{ height: 1, background: dark ? "rgba(255,255,255,.06)" : "#E5E7EB", margin: "4px 0" }} />
                <div style={{ fontWeight: 900, fontSize: 14, color: tx }}>Datos del vehículo</div>
                {VAN_FIELDS.map(({ k, l }) => (
                    <Card key={k} dark={dark} style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 10, color: mu, fontWeight: 900, textTransform: "uppercase", letterSpacing: 1 }}>{l}</div>
                            {ed === k
                                ? <input autoFocus value={tmp} onChange={e => setTmp(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { setVan(v => ({ ...v, [k]: tmp })); setEd(null); } }} style={{ fontWeight: 700, fontSize: 14, color: tx, width: "100%", outline: "none", borderBottom: `2px solid ${C.gastos}`, background: "transparent", marginTop: 2, paddingBottom: 2 }} />
                                : <div style={{ fontWeight: 700, fontSize: 14, color: tx, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{van[k] || "—"}</div>
                            }
                        </div>
                        {ed === k
                            ? <button onClick={() => { setVan(v => ({ ...v, [k]: tmp })); setEd(null); }} style={{ background: C.viajes, color: "#fff", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 900, cursor: "pointer" }}>✓</button>
                            : <button onClick={() => { setEd(k); setTmp(van[k]); }} style={{ background: dark ? "#2a2a2a" : "#F3F4F6", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, color: mu, cursor: "pointer" }}>Editar</button>
                        }
                    </Card>
                ))}
            </div>
            {editSeg && (
                <Sheet onClose={() => setEditSeg(false)} dark={dark}>
                    <div style={{ fontWeight: 900, fontSize: 18, color: dark ? "#f0f0f0" : "#111", marginBottom: 4 }}>🛻 Número asistencia</div>
                    <Inp type="tel" value={tmpSeg} onChange={(e: ChangeEvent<HTMLInputElement>) => setTmpSeg(e.target.value)} placeholder="Ej: 900 100 200" dark={dark} style={{ fontSize: 20, fontWeight: 900, textAlign: "center", letterSpacing: 3, marginBottom: 16 }} />
                    <button onClick={() => { setSegNum(tmpSeg.trim()); setEditSeg(false); }} style={{ width: "100%", padding: "16px", borderRadius: 16, background: C.gastos, color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: "pointer", marginBottom: 10 }}>💾 Guardar</button>
                    <button onClick={() => setEditSeg(false)} style={{ width: "100%", padding: "12px", borderRadius: 16, background: "transparent", color: mu, border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Cancelar</button>
                </Sheet>
            )}

        </div>
    );
};

// ─── DOCS ────────────────────────────────────────────────
const DocsScreen: FC<{
    onBack: () => void, dark: boolean,
    isPro: boolean, onShowPro: () => void
}> = ({ onBack, dark, isPro, onShowPro }) => {
    const DC = [{ id: "carnet", l: "Carnet", e: "🪪", c: C.seguridad }, { id: "seguro", l: "Seguro", e: "🛡️", c: C.viajes }, { id: "itv", l: "ITV", e: "🔧", c: C.gastos }, { id: "matricula", l: "Ficha", e: "📋", c: "#374151" }, { id: "medico", l: "Sanitaria", e: "🏥", c: "#EF4444" }, { id: "otros", l: "Otros", e: "📄", c: C.bitacora }];
    const [docs, setDocs] = useState<Doc[]>([]);
    const [open, setOpen] = useState(false); const [fc, setFc] = useState("carnet"); const [fn, setFn] = useState(""); const [ft, setFt] = useState(""); const [fPhoto, setFPhoto] = useState<string | null>(null);
    const [filterCat, setFilterCat] = useState<string | null>(null);
    const [viewDoc, setViewDoc] = useState<Doc | null>(null);
    const docRef = useRef<HTMLInputElement>(null);
    const tx = dark ? "#f0f0f0" : "#111"; const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF"; const cardBg = dark ? "#1e1e1e" : "#fff";

    const addDoc = () => {
        if (!fn.trim()) return;
        const m = DC.find(d => d.id === fc)!;
        setDocs(p => [{ id: uid(), cat: fc, name: fn.trim(), note: ft.trim(), emoji: m.e, color: m.c, label: m.l, photo: fPhoto }, ...p]);
        setFn(""); setFt(""); setFPhoto(null); setOpen(false);
    };

    const exportPDF = () => {
        if (!isPro) { onShowPro(); return; }
        const list = filterCat ? docs.filter(d => d.cat === filterCat) : docs;
        const title = filterCat ? `Documentos: ${list[0]?.label || ""}` : "Todos los Documentos";
        const rows = list.map(d => `
            <div style="border-bottom:1px solid #eee;padding:20px;page-break-inside:avoid">
                 <div style="display:flex;align-items:center;gap:12px">
                    <span style="font-size:32px">${d.emoji}</span>
                    <div>
                         <div style="font-weight:900;font-size:18px">${d.name}</div>
                         <div style="font-size:11px;color:${d.color};font-weight:bolder">${d.label.toUpperCase()}</div>
                    </div>
                 </div>
                 ${d.note ? `<div style="background:#f9f9f9;padding:12px;border-radius:10px;margin-top:12px;font-size:14px;color:#444">${d.note}</div>` : ""}
                 ${d.photo ? `<img src="${d.photo}" style="width:100%;display:block;margin-top:16px;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.1)"/>` : ""}
            </div>`).join("");
        const html = `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:40px;max-width:850px;margin:auto}h1{color:${C.docs};margin-bottom:20px;border-bottom:2px solid ${C.docs};padding-bottom:10px}</style></head><body><h1>📁 Vancora — Documentación</h1><h2>${title}</h2>${rows}<script>window.onload=()=>window.print()<\/script></body></html>`;
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = `documentos-vancora.html`; a.click();
    };

    const sCat = filterCat ? DC.find(c => c.id === filterCat) ?? DC[0] : DC[0];
    const catDocs = filterCat ? docs.filter(d => d.cat === filterCat) : [];

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", background: dark ? "#121212" : BG }}>
            <Hdr title="Documentos" onBack={onBack} accent={C.docs} dark={dark}
                right={
                    <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={exportPDF} style={{ width: 38, height: 38, borderRadius: "50%", background: dark ? "#2a2a2a" : "#fff", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,.1)", position: "relative" }}>
                            <FileDown size={18} color={dark ? "#ccc" : "#555"} />
                            {!isPro && <Lock size={8} color="#F5A623" style={{ position: "absolute", bottom: 6, right: 6 }} />}
                        </button>
                        <AddBtn onClick={() => setOpen(s => !s)} color={C.docs} />
                    </div>
                } />
            <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 180px", display: "flex", flexDirection: "column", gap: 12 }}>
                {!filterCat ? (
                    <>
                        <div style={{ background: `linear-gradient(135deg,${C.docs},#7b1a14)`, borderRadius: 24, padding: "20px 22px", boxShadow: `0 8px 28px ${C.docs}44` }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,.75)" }}>Documentos guardados</div>
                            <div style={{ fontSize: 48, fontWeight: 900, color: "#fff", letterSpacing: -2, marginTop: 4, lineHeight: 1 }}>{docs.length}</div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                            {DC.map(cat => {
                                const qty = docs.filter(d => d.cat === cat.id).length;
                                return (
                                    <button key={cat.id} onClick={() => setFilterCat(cat.id)} 
                                        style={{ 
                                            padding: 14, display: "flex", alignItems: "center", gap: 12, 
                                            border: `2px solid ${dark ? "rgba(255,255,255,.05)" : "#EBEBEB"}`, 
                                            borderRadius: 18, background: cardBg, cursor: "pointer", textAlign: "left",
                                            boxShadow: dark ? "0 2px 8px rgba(0,0,0,.2)" : "0 2px 10px rgba(0,0,0,.04)", transition: "all 0.2s",
                                            WebkitTapHighlightColor: "transparent"
                                        }}>
                                        <div style={{ width: 42, height: 42, borderRadius: 14, background: cat.c + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{cat.e}</div>
                                        <div><div style={{ fontWeight: 900, fontSize: 13, color: tx }}>{cat.l}</div><div style={{ fontSize: 11, color: mu, marginTop: 1, fontWeight: 500 }}>{qty} docs</div></div>
                                    </button>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 0 8px" }}>
                            <button onClick={() => setFilterCat(null)} style={{ background: dark ? "rgba(255,255,255,.1)" : "#E5E7EB", border: "none", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><ChevronLeft size={18} color={tx} /></button>
                            <div style={{ fontSize: 24 }}>{sCat.e}</div>
                            <div style={{ fontWeight: 900, fontSize: 18, color: tx }}>{sCat.l}</div>
                            <div style={{ flex: 1 }} />
                            <Pill c={sCat.c}>{catDocs.length} docs</Pill>
                        </div>
                        {catDocs.length === 0 && !open && (
                            <div style={{ textAlign: "center", padding: "40px 0", color: mu }}>
                                <div style={{ fontSize: 40, marginBottom: 10, opacity: 0.5 }}>{sCat.e}</div>
                                <div style={{ fontWeight: 700, fontSize: 15, color: tx }}>Carpeta vacía</div>
                                <div style={{ fontSize: 13, marginTop: 4 }}>Toca el botón + para añadir un documento aquí</div>
                            </div>
                        )}
                    </div>
                )}
                {open && (
                    <Card dark={dark} style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                            {DC.map(cat => (
                                <button key={cat.id} onClick={() => setFc(cat.id)} style={{ display: "flex", alignItems: "center", gap: 8, padding: 10, borderRadius: 14, border: `2px solid ${fc === cat.id ? cat.c : dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`, background: fc === cat.id ? cat.c + "18" : "transparent", cursor: "pointer", textAlign: "left" }}>
                                    <span style={{ fontSize: 18 }}>{cat.e}</span>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: fc === cat.id ? cat.c : mu }}>{cat.l}</span>
                                </button>
                            ))}
                        </div>
                        <Inp value={fn} onChange={(e: ChangeEvent<HTMLInputElement>) => setFn(e.target.value)} placeholder="Nombre del documento…" dark={dark} />
                        <Inp value={ft} onChange={(e: ChangeEvent<HTMLInputElement>) => setFt(e.target.value)} placeholder="Nota: caducidad, póliza…" dark={dark} />
                        <label style={{ border: `2px dashed ${dark ? "rgba(255,255,255,.15)" : "#EBEBEB"}`, borderRadius: 14, padding: 12, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, background: fPhoto ? C.viajes + "18" : dark ? "#2a2a2a" : "#FAFAFA" }}>
                            {fPhoto
                                ? <><img src={fPhoto} alt="" style={{ width: "100%", height: 90, objectFit: "cover", borderRadius: 10, display: "block" }} /><span style={{ fontSize: 12, fontWeight: 700, color: "#22C55E" }}>✅ Foto adjuntada</span></>
                                : <><Camera size={24} color={mu} /><span style={{ fontSize: 13, fontWeight: 700, color: mu }}>Adjuntar foto del documento</span></>
                            }
                            <input ref={docRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = ev => setFPhoto(ev.target?.result as string); r.readAsDataURL(f); } e.target.value = ""; }} />
                        </label>
                        <button onClick={addDoc} style={{ background: C.docs, color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontWeight: 900, fontSize: 14, cursor: "pointer" }}>✅ Guardar documento</button>
                    </Card>
                )}
                {docs.length === 0 && !open && !filterCat && (
                    <div style={{ textAlign: "center", padding: "48px 0", color: mu }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
                        <div style={{ fontWeight: 700, color: tx }}>Sin documentos aún</div>
                        <div style={{ fontSize: 13, marginTop: 4 }}>Guarda tu carnet, seguro, ITV y más</div>
                    </div>
                )}
                {docs.filter(d => !filterCat || d.cat === filterCat).map(d => (
                    <Card key={d.id} dark={dark} style={{ overflow: "hidden" }}>
                        <div onClick={() => setViewDoc(d)} style={{ cursor: "pointer", WebkitTapHighlightColor: "transparent" }}>
                            {d.photo && <div style={{ position: "relative" }}>
                                <img src={d.photo} alt="" style={{ width: "100%", height: 130, objectFit: "cover", display: "block" }} />
                                <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,.5)", borderRadius: 12, padding: "6px 12px", color: "#fff", fontSize: 11, fontWeight: 900, backdropFilter: "blur(5px)", display: "flex", alignItems: "center", gap: 5 }}><span>🔍</span> Ampliar</div>
                            </div>}
                            <div style={{ padding: "14px 16px", display: "flex", alignItems: "flex-start", gap: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 14, background: d.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{d.emoji}</div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                        <div style={{ minWidth: 0 }}><div style={{ fontWeight: 900, fontSize: 15, color: tx, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div><div style={{ marginTop: 4 }}><Pill c={d.color}>{d.label}</Pill></div></div>
                                        <button onClick={(e) => { e.stopPropagation(); setDocs(p => p.filter(x => x.id !== d.id)); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}><Trash2 size={16} color="#EF4444" /></button>
                                    </div>
                                    {d.note && <div style={{ fontSize: 13, color: tx, marginTop: 10, background: dark ? "rgba(255,255,255,.05)" : "#F3F4F6", padding: "10px 14px", borderRadius: 12, lineHeight: 1.4 }}>{d.note}</div>}
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
            {viewDoc && (
                <div style={{ position: "fixed", inset: 0, zIndex: 100, background: dark ? "rgba(0,0,0,0.95)" : "rgba(255,255,255,0.95)", display: "flex", flexDirection: "column", backdropFilter: "blur(10px)" }} onClick={() => setViewDoc(null)}>
                    <div style={{ padding: "16px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${dark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.05)"}`, paddingBottom: 16 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ fontSize: 24 }}>{viewDoc.emoji}</div>
                            <div>
                                <div style={{ fontWeight: 900, fontSize: 16, color: dark ? "#fff" : "#111" }}>{viewDoc.name}</div>
                                <div style={{ fontSize: 12, color: viewDoc.color, fontWeight: 700, marginTop: 2 }}>{viewDoc.label.toUpperCase()}</div>
                            </div>
                        </div>
                        <button onClick={() => setViewDoc(null)} style={{ background: dark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.05)", border: "none", color: dark ? "#fff" : "#111", borderRadius: "50%", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><X size={20} /></button>
                    </div>
                    {viewDoc.note && (
                        <div style={{ padding: "20px 20px 0", flexShrink: 0 }}>
                            <div style={{ background: dark ? "rgba(255,255,255,.05)" : "#F9FAFB", padding: 16, borderRadius: 16, border: `1px solid ${dark ? "rgba(255,255,255,.1)" : "#E5E7EB"}` }}>
                                <div style={{ fontSize: 10, fontWeight: 900, color: mu, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>NOTAS / DATOS IMPORTANTES</div>
                                <div style={{ fontSize: 15, color: dark ? "#f0f0f0" : "#111", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{viewDoc.note}</div>
                            </div>
                        </div>
                    )}
                    <div style={{ flex: 1, padding: 20, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                        {viewDoc.photo ? (
                            <img src={viewDoc.photo} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 16, boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }} />
                        ) : (
                            <div style={{ textAlign: "center", color: mu }}>
                                <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.5 }}>📸</div>
                                <div style={{ fontSize: 15, fontWeight: 700 }}>Sin foto adjunta</div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── APP ROOT ────────────────────────────────────────────
export default function App() {
    const [screen, setScreen] = useState("home");
    const [trips, setTrips] = useState<Trip[]>(SEED_TRIPS);
    const [expenses, setExpenses] = useState<Expense[]>(SEED_EXP);
    const [checklist, setChecklist] = useState<ChecklistItem[]>(SEED_CHECKLIST);
    const [expLimits, setExpLimits] = useState({ dia: 0, semana: 0, mes: 0 });
    const [quickExp, setQuickExp] = useState(false);
    const [qd, setQd] = useState(""); const [qa, setQa] = useState(""); const [qc, setQc] = useState("Combustible");
    const [isPro, setIsPro] = useState(false);
    const [showPro, setShowPro] = useState(false);
    const [dark, setDark] = useState(false);
    const [segNum, setSegNum] = useState("900 121 345");
    const [callNum, setCallNum] = useState<{ label: string, sub: string, icon: string, color: string, num: string } | null>(null);

    const appBg = dark ? "#121212" : BG;
    const cardBg = dark ? "#1e1e1e" : "#fff";
    const tx = dark ? "#f0f0f0" : "#111";
    const mu = dark ? "rgba(255,255,255,.4)" : "#9CA3AF";

    const go = (id: string) => setScreen(id);
    const saveQuick = () => {
        const n = parseFloat(qa); if (!qd.trim() || isNaN(n)) return;
        const d = new Date(), dt = `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleDateString("es-ES", { month: "short" })}`;
        const mon = d.toLocaleDateString("es-ES", { month: "short" });
        const { color, icon } = CATS[qc];
        setExpenses(p => [{ id: uid(), cat: qc, desc: qd.trim(), amount: n, date: dt, month: mon, color, icon, ts: Date.now() }, ...p]);
        setQd(""); setQa(""); setQuickExp(false);
    };

    return (
        <div style={{
            maxWidth: 430, margin: "0 auto", height: "100dvh", display: "flex",
            flexDirection: "column", overflow: "hidden", background: appBg, position: "relative",
            transition: "background .3s",
            paddingTop: "env(safe-area-inset-top, 20px)"
        }}>
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {screen === "home" && <HomeScreen onNav={go} trips={trips} expenses={expenses} isPro={isPro} onShowPro={() => setShowPro(true)} dark={dark} onToggleDark={() => setDark(d => !d)} onCall={setCallNum} segNum={segNum} />}
                {screen === "viajes" && <ViajesScreen onBack={() => go("home")} trips={trips} setTrips={p => setTrips(typeof p === "function" ? p(trips) : p)} onQuickExp={() => setQuickExp(true)} dark={dark} />}
                {screen === "gastos" && <GastosScreen onBack={() => go("home")} expenses={expenses} setExpenses={p => setExpenses(typeof p === "function" ? p(expenses) : p)} isPro={isPro} onShowPro={() => setShowPro(true)} dark={dark} expLimits={expLimits} setExpLimits={setExpLimits} />}
                {screen === "spots" && <SpotsScreen onBack={() => go("home")} isPro={isPro} onShowPro={() => setShowPro(true)} dark={dark} />}
                {screen === "seguridad" && <SeguridadScreen onBack={() => go("home")} dark={dark} checklist={checklist} setChecklist={setChecklist} />}
                {screen === "mivan" && <MiVanScreen onBack={() => go("home")} dark={dark} segNum={segNum} setSegNum={setSegNum} onCall={setCallNum} />}
                {screen === "docs" && <DocsScreen onBack={() => go("home")} dark={dark} isPro={isPro} onShowPro={() => setShowPro(true)} />}
                {screen === "bitacora" && <BitacoraScreen onBack={() => go("home")} trips={trips} setTrips={p => setTrips(typeof p === "function" ? p(trips) : p)} dark={dark} isPro={isPro} onShowPro={() => setShowPro(true)} />}
            </div>

            {/* Assistance Modal Shared */}
            {callNum && (
                <Sheet onClose={() => setCallNum(null)} dark={dark}>
                    <div style={{ textAlign: "center", marginBottom: 24 }}>
                        <div style={{ fontSize: 48, marginBottom: 8 }}>{callNum.icon}</div>
                        <div style={{ fontWeight: 900, fontSize: 20, color: dark ? "#f0f0f0" : "#111" }}>{callNum.label}</div>
                        <div style={{ color: mu, fontSize: 14, marginTop: 4 }}>{callNum.sub}</div>
                        <div style={{ fontWeight: 900, fontSize: 28, marginTop: 12, letterSpacing: 2, color: callNum.color }}>{callNum.num}</div>
                    </div>
                    <a href={`tel:${callNum.num}`} onClick={() => setCallNum(null)} style={{ display: "flex", width: "100%", padding: "16px", borderRadius: 16, background: callNum.color, color: "#fff", fontWeight: 900, fontSize: 16, textDecoration: "none", alignItems: "center", justifyContent: "center", gap: 10, boxSizing: "border-box", marginBottom: 10 }}>
                        <Phone size={20} />Llamar al {callNum.num}
                    </a>
                    <button onClick={() => setCallNum(null)} style={{ width: "100%", padding: "12px", borderRadius: 16, background: "transparent", color: mu, border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Cancelar</button>
                </Sheet>
            )}

            {/* Bottom Nav */}
            <nav style={{
                flexShrink: 0, background: dark ? "#0a0a0a" : "#0d1b2e",
                borderTop: `1px solid ${dark ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.08)"}`
            }}>
                <div style={{ display: "flex" }}>
                    {NAV.map(({ id, l, icon, color }) => {
                        const isActive = screen === id;
                        return (
                            <button key={id} onClick={() => go(id)}
                                style={{
                                    flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
                                    gap: 2, padding: "9px 0 11px", border: "none", background: "none",
                                    cursor: "pointer", WebkitTapHighlightColor: "transparent", position: "relative"
                                }}>
                                {isActive && <div style={{
                                    position: "absolute", top: 0, left: "50%",
                                    transform: "translateX(-50%)", width: 28, height: 3,
                                    borderRadius: "0 0 4px 4px", background: color
                                }} />}
                                <div style={{
                                    width: 44, height: 38, borderRadius: 14, display: "flex",
                                    alignItems: "center", justifyContent: "center", fontSize: 22,
                                    background: isActive ? color + "33" : "transparent",
                                    boxShadow: isActive ? `0 4px 12px ${color}44` : "none",
                                    transition: "all .3s cubic-bezier(.4,0,.2,1)", transform: isActive ? "scale(1.1) translateY(-2px)" : "none",
                                    marginBottom: 2
                                }}>
                                    {icon}
                                </div>
                                <span style={{
                                    fontSize: 10, fontWeight: isActive ? 900 : 600,
                                    color: isActive ? "#fff" : "rgba(255,255,255,.4)", 
                                    letterSpacing: .3, textTransform: "uppercase"
                                }}>{l}</span>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* Quick expense modal */}
            {quickExp && (
                <div style={{
                    position: "absolute", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 50,
                    display: "flex", alignItems: "flex-end"
                }} onClick={() => setQuickExp(false)}>
                    <div style={{
                        background: cardBg, width: "100%", borderRadius: "28px 28px 0 0",
                        padding: "8px 24px 40px"
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{
                            width: 40, height: 4, background: dark ? "rgba(255,255,255,.1)" : "#E5E7EB",
                            borderRadius: 2, margin: "12px auto 16px"
                        }} />
                        <div style={{ fontWeight: 900, fontSize: 17, color: tx, marginBottom: 16 }}>⚡ Gasto rápido</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                            {Object.keys(CATS).map(cat => (
                                <button key={cat} onClick={() => setQc(cat)} style={{ padding: "7px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700, border: "2px solid", cursor: "pointer", borderColor: qc === cat ? CATS[cat].color : dark ? "rgba(255,255,255,.15)" : "#E5E7EB", background: qc === cat ? CATS[cat].color : "transparent", color: qc === cat ? "#fff" : mu }}>
                                    {CATS[cat].icon} {cat}
                                </button>
                            ))}
                        </div>
                        <Inp value={qd} onChange={(e: ChangeEvent<HTMLInputElement>) => setQd(e.target.value)} placeholder="Descripción…" dark={dark} style={{ marginBottom: 10 }} />
                        <Inp type="number" value={qa} onChange={(e: ChangeEvent<HTMLInputElement>) => setQa(e.target.value)} placeholder="Cantidad €" dark={dark} style={{ marginBottom: 16 }} />
                        <button onClick={saveQuick} style={{ width: "100%", padding: "16px", borderRadius: 16, background: C.gastos, color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: "pointer", marginBottom: 10, boxShadow: `0 6px 18px ${C.gastos}44` }}>✅ Guardar gasto</button>
                        <button onClick={() => setQuickExp(false)} style={{ width: "100%", padding: "12px", borderRadius: 16, background: "transparent", color: mu, border: `2px solid ${dark ? "rgba(255,255,255,.12)" : "#E5E7EB"}`, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Cancelar</button>
                    </div>
                </div>
            )}

            {showPro && <ProModal onClose={() => setShowPro(false)} onActivate={() => { setIsPro(true); setShowPro(false); }} dark={dark} />}
        </div>
    );
}
