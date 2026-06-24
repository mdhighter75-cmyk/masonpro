import { useState, useCallback } from "react";

// ── palette ──────────────────────────────────────────────────────────────────
// Charcoal-cement base, aged-brick red accent, mortar tan secondary
const C = {
  bg:       "#1C1C1E",
  surface:  "#2A2A2C",
  card:     "#323234",
  border:   "#48484A",
  red:      "#C0392B",
  redLight: "#E74C3C",
  tan:      "#C8A882",
  tanDim:   "#8B7355",
  text:     "#F2F2F7",
  muted:    "#98989E",
  green:    "#30D158",
  yellow:   "#FFD60A",
};

// ── unit price catalogue ─────────────────────────────────────────────────────
const MATERIAL_PRESETS = [
  { label: "CMU Block 8\"",    unit: "block",  defaultPrice: 2.50  },
  { label: "CMU Block 12\"",   unit: "block",  defaultPrice: 3.75  },
  { label: "Face Brick",       unit: "brick",  defaultPrice: 0.85  },
  { label: "Mortar / Mud Bag", unit: "bag",    defaultPrice: 12.00 },
  { label: "Sand (ton)",       unit: "ton",    defaultPrice: 45.00 },
  { label: "Rebar #4",         unit: "stick",  defaultPrice: 8.50  },
  { label: "Rebar #5",         unit: "stick",  defaultPrice: 11.00 },
  { label: "Wire Ties",        unit: "bundle", defaultPrice: 18.00 },
  { label: "Grout Bag",        unit: "bag",    defaultPrice: 9.00  },
  { label: "Lintel / Angle",   unit: "pc",     defaultPrice: 22.00 },
  { label: "Waterproofer",     unit: "gal",    defaultPrice: 28.00 },
  { label: "Foam Backer Rod",  unit: "roll",   defaultPrice: 14.00 },
];

const TOOL_PRESETS = [
  { label: "Masonry Saw",       unit: "day",  defaultPrice: 85.00  },
  { label: "Electric Mixer",    unit: "day",  defaultPrice: 55.00  },
  { label: "Scaffolding Set",   unit: "day",  defaultPrice: 75.00  },
  { label: "Generator",         unit: "day",  defaultPrice: 65.00  },
  { label: "Mortar Pan/Mixer",  unit: "day",  defaultPrice: 35.00  },
  { label: "Laser Level",       unit: "day",  defaultPrice: 25.00  },
  { label: "Grinder",           unit: "day",  defaultPrice: 40.00  },
  { label: "Compressor",        unit: "day",  defaultPrice: 50.00  },
];

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const newId = () => Math.random().toString(36).slice(2, 8);

const blankItem = (preset = null) => ({
  id: newId(),
  label:    preset?.label       ?? "",
  unit:     preset?.unit        ?? "unit",
  qty:      "",
  unitCost: preset?.defaultPrice ?? "",
});

// ── tiny sub-components ──────────────────────────────────────────────────────
function SectionHeader({ emoji, title, right }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                  marginBottom:12 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <span style={{ fontSize:20 }}>{emoji}</span>
        <span style={{ color:C.tan, fontWeight:700, fontSize:15,
                        letterSpacing:"0.04em", textTransform:"uppercase" }}>
          {title}
        </span>
      </div>
      {right}
    </div>
  );
}

function AddBtn({ label, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:"transparent", border:`1px solid ${C.border}`,
      color:C.tan, borderRadius:8, padding:"6px 14px",
      fontSize:13, cursor:"pointer", display:"flex", alignItems:"center", gap:6,
    }}>
      <span style={{ fontSize:16, lineHeight:1 }}>＋</span>{label}
    </button>
  );
}

function QuickAdd({ presets, onAdd }) {
  return (
    <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:14 }}>
      {presets.map(p => (
        <button key={p.label} onClick={() => onAdd(p)} style={{
          background:C.surface, border:`1px solid ${C.border}`,
          color:C.muted, borderRadius:20, padding:"4px 12px",
          fontSize:12, cursor:"pointer", whiteSpace:"nowrap",
        }}>
          {p.label}
        </button>
      ))}
    </div>
  );
}

function LineItem({ item, onChange, onRemove, showUnit = true }) {
  const total = (parseFloat(item.qty)||0) * (parseFloat(item.unitCost)||0);
  return (
    <div style={{ background:C.surface, borderRadius:10, padding:12,
                  marginBottom:8, border:`1px solid ${C.border}` }}>
      {/* name row */}
      <div style={{ display:"flex", gap:8, marginBottom:8 }}>
        <input
          value={item.label}
          onChange={e => onChange({ ...item, label: e.target.value })}
          placeholder="Item name"
          style={inputStyle({ flex:1 })}
        />
        {showUnit && (
          <input
            value={item.unit}
            onChange={e => onChange({ ...item, unit: e.target.value })}
            placeholder="unit"
            style={inputStyle({ width:70 })}
          />
        )}
        <button onClick={onRemove} style={{
          background:"transparent", border:"none", color:C.muted,
          fontSize:18, cursor:"pointer", paddingInline:4, lineHeight:1,
        }}>×</button>
      </div>
      {/* qty + cost + total */}
      <div style={{ display:"flex", gap:8, alignItems:"center" }}>
        <label style={labelStyle}>Qty</label>
        <input
          type="number" min="0" value={item.qty}
          onChange={e => onChange({ ...item, qty: e.target.value })}
          placeholder="0"
          style={inputStyle({ width:80 })}
        />
        <label style={labelStyle}>$ / {item.unit||"unit"}</label>
        <input
          type="number" min="0" step="0.01" value={item.unitCost}
          onChange={e => onChange({ ...item, unitCost: e.target.value })}
          placeholder="0.00"
          style={inputStyle({ width:90 })}
        />
        <span style={{ marginLeft:"auto", color: total>0 ? C.tan : C.muted,
                        fontWeight:700, fontSize:14 }}>
          {total > 0 ? fmt(total) : "—"}
        </span>
      </div>
    </div>
  );
}

function inputStyle(extra = {}) {
  return {
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 8, color: C.text, padding: "8px 10px",
    fontSize: 14, outline: "none", ...extra,
  };
}
const labelStyle = { color: C.muted, fontSize: 12, whiteSpace:"nowrap" };

// ── main app ─────────────────────────────────────────────────────────────────
export default function MasonPro() {
  const [jobName,    setJobName]    = useState("");
  const [clientName, setClientName] = useState("");
  const [jobType,    setJobType]    = useState("Block Wall");
  const [notes,      setNotes]      = useState("");

  const [materials, setMaterials] = useState([blankItem()]);
  const [tools,     setTools]     = useState([blankItem()]);

  // labor
  const [workers,   setWorkers]   = useState("2");
  const [days,      setDays]      = useState("1");
  const [ratePerDay, setRate]     = useState("250");

  // margin
  const [margin, setMargin] = useState("30");

  // ── computed ─────────────────────────────────────────────────────────────
  const sumItems = items =>
    items.reduce((s, i) => s + (parseFloat(i.qty)||0)*(parseFloat(i.unitCost)||0), 0);

  const matCost   = sumItems(materials);
  const toolCost  = sumItems(tools);
  const laborCost = (parseFloat(workers)||0)*(parseFloat(days)||0)*(parseFloat(ratePerDay)||0);
  const subtotal  = matCost + toolCost + laborCost;
  const pct       = (parseFloat(margin)||0) / 100;
  const charge    = pct < 1 ? subtotal / (1 - pct) : subtotal;
  const profit    = charge - subtotal;

  // ── update helpers ────────────────────────────────────────────────────────
  const updMat  = useCallback((id, val) =>
    setMaterials(prev => prev.map(i => i.id===id ? val : i)), []);
  const remMat  = useCallback(id =>
    setMaterials(prev => prev.filter(i => i.id!==id)), []);
  const addMat  = useCallback(preset =>
    setMaterials(prev => [...prev, blankItem(preset)]), []);

  const updTool = useCallback((id, val) =>
    setTools(prev => prev.map(i => i.id===id ? val : i)), []);
  const remTool = useCallback(id =>
    setTools(prev => prev.filter(i => i.id!==id)), []);
  const addTool = useCallback(preset =>
    setTools(prev => [...prev, blankItem(preset)]), []);

  // score color
  const marginPct = subtotal > 0 ? (profit/charge)*100 : 0;
  const marginColor = marginPct >= 25 ? C.green : marginPct >= 15 ? C.yellow : C.red;

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ background:C.bg, minHeight:"100vh", color:C.text,
                  fontFamily:"'Inter', system-ui, sans-serif",
                  maxWidth:680, margin:"0 auto", padding:"0 0 80px" }}>

      {/* ── HEADER ── */}
      <div style={{ background:C.red, padding:"18px 20px 16px",
                    position:"sticky", top:0, zIndex:10,
                    boxShadow:"0 2px 12px rgba(0,0,0,.5)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:28 }}>🧱</span>
          <div>
            <div style={{ fontWeight:900, fontSize:22, letterSpacing:"-0.02em",
                          lineHeight:1 }}>MasonPro</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.75)",
                          letterSpacing:"0.08em", textTransform:"uppercase" }}>
              Job Bid Calculator
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding:"0 16px" }}>

        {/* ── JOB INFO ── */}
        <Section>
          <SectionHeader emoji="📋" title="Job Info" />
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <input value={jobName} onChange={e=>setJobName(e.target.value)}
              placeholder="Job name (e.g. Smith Backyard Wall)"
              style={inputStyle({ width:"100%", boxSizing:"border-box" })} />
            <input value={clientName} onChange={e=>setClientName(e.target.value)}
              placeholder="Client name"
              style={inputStyle({ width:"100%", boxSizing:"border-box" })} />
            <select value={jobType} onChange={e=>setJobType(e.target.value)}
              style={inputStyle({ width:"100%", boxSizing:"border-box" })}>
              {["Block Wall","Brick Veneer","Retaining Wall","Chimney / Fireplace",
                "Driveway / Patio Pavers","Foundation Block","Tuckpointing / Repair",
                "Stone Work","Other"].map(t=>(
                <option key={t}>{t}</option>
              ))}
            </select>
            <textarea value={notes} onChange={e=>setNotes(e.target.value)}
              placeholder="Job notes (dimensions, special conditions…)"
              rows={3}
              style={inputStyle({ width:"100%", boxSizing:"border-box",
                                  resize:"vertical", lineHeight:1.5 })} />
          </div>
        </Section>

        {/* ── MATERIALS ── */}
        <Section>
          <SectionHeader emoji="🪨" title="Materials"
            right={<AddBtn label="Add" onClick={()=>addMat(null)} />} />
          <QuickAdd presets={MATERIAL_PRESETS} onAdd={addMat} />
          {materials.map(item => (
            <LineItem key={item.id} item={item}
              onChange={val=>updMat(item.id,val)}
              onRemove={()=>remMat(item.id)} />
          ))}
          <SubtotalRow label="Materials subtotal" value={matCost} />
        </Section>

        {/* ── TOOLS / EQUIPMENT ── */}
        <Section>
          <SectionHeader emoji="🪚" title="Tools & Equipment"
            right={<AddBtn label="Add" onClick={()=>addTool(null)} />} />
          <QuickAdd presets={TOOL_PRESETS} onAdd={addTool} />
          {tools.map(item => (
            <LineItem key={item.id} item={item}
              onChange={val=>updTool(item.id,val)}
              onRemove={()=>remTool(item.id)}
              showUnit={false} />
          ))}
          <SubtotalRow label="Tools subtotal" value={toolCost} />
        </Section>

        {/* ── LABOR ── */}
        <Section>
          <SectionHeader emoji="👷" title="Labor" />
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            <LaborField label="Workers" value={workers}
              onChange={setWorkers} placeholder="2" />
            <LaborField label="Days" value={days}
              onChange={setDays} placeholder="3" />
            <LaborField label="$ / Worker / Day" value={ratePerDay}
              onChange={setRate} placeholder="250" />
          </div>
          <SubtotalRow label="Labor subtotal" value={laborCost} />
        </Section>

        {/* ── PROFIT MARGIN ── */}
        <Section>
          <SectionHeader emoji="📈" title="Your Profit Margin" />
          <div style={{ display:"flex", alignItems:"center", gap:16,
                        flexWrap:"wrap" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <input type="range" min="5" max="60" value={margin}
                onChange={e=>setMargin(e.target.value)}
                style={{ accentColor:C.red, width:160 }} />
              <div style={{ background:C.card, border:`1px solid ${C.border}`,
                            borderRadius:8, padding:"6px 12px",
                            display:"flex", alignItems:"center", gap:4 }}>
                <input type="number" min="1" max="80" value={margin}
                  onChange={e=>setMargin(e.target.value)}
                  style={{ background:"transparent", border:"none", color:C.text,
                            width:40, fontSize:16, fontWeight:700, textAlign:"center",
                            outline:"none" }} />
                <span style={{ color:C.muted, fontSize:14 }}>%</span>
              </div>
            </div>
            <div style={{ fontSize:13, color:C.muted }}>
              Profit margin on final price
            </div>
          </div>
        </Section>

        {/* ── SUMMARY ── */}
        <div style={{ background: `linear-gradient(135deg, ${C.card} 0%, #2E1E1E 100%)`,
                      border:`2px solid ${C.red}`, borderRadius:16,
                      padding:20, marginTop:8 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <span style={{ fontSize:22 }}>💰</span>
            <span style={{ fontWeight:800, fontSize:16, textTransform:"uppercase",
                            letterSpacing:"0.06em", color:C.tan }}>
              Bid Summary
            </span>
          </div>

          {jobName && (
            <div style={{ color:C.muted, fontSize:13, marginBottom:12 }}>
              {jobType} · {jobName}{clientName ? ` · ${clientName}` : ""}
            </div>
          )}

          <SummaryRow label="Materials"   value={matCost}  />
          <SummaryRow label="Tools / Equipment" value={toolCost} />
          <SummaryRow label="Labor"        value={laborCost} />
          <div style={{ borderTop:`1px solid ${C.border}`, margin:"12px 0" }} />
          <SummaryRow label="Your total cost" value={subtotal} bold />

          <div style={{ margin:"16px 0 8px",
                        background:C.surface, borderRadius:12, padding:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between",
                          alignItems:"baseline" }}>
              <span style={{ color:C.muted, fontSize:14 }}>Charge the client</span>
              <span style={{ fontSize:28, fontWeight:900, color:C.tan }}>
                {fmt(charge)}
              </span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between",
                          marginTop:8, alignItems:"center" }}>
              <span style={{ color:C.muted, fontSize:13 }}>
                Your profit ({margin}% margin)
              </span>
              <span style={{ fontWeight:700, fontSize:16, color:marginColor }}>
                {fmt(profit)}
              </span>
            </div>
            {/* profit bar */}
            <div style={{ background:C.border, borderRadius:99, height:6,
                          marginTop:10, overflow:"hidden" }}>
              <div style={{ background:marginColor, borderRadius:99,
                            width:`${Math.min(marginPct, 100)}%`, height:"100%",
                            transition:"width .3s" }} />
            </div>
            <div style={{ fontSize:11, color:marginColor, marginTop:4,
                          textAlign:"right" }}>
              {marginPct.toFixed(1)}% profit margin{" "}
              {marginPct >= 25 ? "✓ Good" : marginPct >= 15 ? "⚠ Thin" : "✗ Low"}
            </div>
          </div>

          {/* per-day breakdown */}
          {parseFloat(days) > 0 && charge > 0 && (
            <div style={{ display:"flex", gap:8, marginTop:12 }}>
              <MiniCard label="Per day" value={fmt(charge/(parseFloat(days)||1))} />
              <MiniCard label="Per worker/day"
                value={fmt(charge/((parseFloat(workers)||1)*(parseFloat(days)||1)))} />
            </div>
          )}

          {/* copy quote button */}
          <button
            onClick={() => {
              const lines = [
                `=== MASONRY JOB QUOTE ===`,
                jobName    ? `Job: ${jobName}`       : "",
                clientName ? `Client: ${clientName}` : "",
                `Type: ${jobType}`,
                notes      ? `Notes: ${notes}`       : "",
                ``,
                `--- Cost Breakdown ---`,
                `Materials:   ${fmt(matCost)}`,
                `Tools:       ${fmt(toolCost)}`,
                `Labor:       ${fmt(laborCost)}`,
                `Total cost:  ${fmt(subtotal)}`,
                ``,
                `--- Your Quote ---`,
                `CHARGE CLIENT: ${fmt(charge)}`,
                `Your profit (${margin}%): ${fmt(profit)}`,
                ``,
                `Generated by MasonPro`,
              ].filter(l=>l!==undefined).join("\n");
              navigator.clipboard.writeText(lines).catch(()=>{});
            }}
            style={{
              width:"100%", marginTop:16,
              background: C.red, border:"none",
              color:"#fff", fontWeight:800, fontSize:15,
              padding:"14px 0", borderRadius:12, cursor:"pointer",
              letterSpacing:"0.03em",
            }}
          >
            📋 Copy Quote to Clipboard
          </button>
        </div>

      </div>
    </div>
  );
}

// ── layout helpers ────────────────────────────────────────────────────────────
function Section({ children }) {
  return (
    <div style={{ background:C.card, borderRadius:14, padding:16,
                  marginTop:12, border:`1px solid ${C.border}` }}>
      {children}
    </div>
  );
}

function SubtotalRow({ label, value }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between",
                  paddingTop:10, borderTop:`1px solid ${C.border}`, marginTop:8 }}>
      <span style={{ color:C.muted, fontSize:13 }}>{label}</span>
      <span style={{ color: value>0 ? C.tan : C.muted, fontWeight:700 }}>
        {value > 0 ? fmt(value) : "—"}
      </span>
    </div>
  );
}

function SummaryRow({ label, value, bold }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between",
                  marginBottom:6 }}>
      <span style={{ color: bold ? C.text : C.muted,
                     fontWeight: bold ? 700 : 400, fontSize:14 }}>{label}</span>
      <span style={{ color: bold ? C.text : C.muted,
                     fontWeight: bold ? 700 : 400, fontSize:14 }}>
        {fmt(value)}
      </span>
    </div>
  );
}

function LaborField({ label, value, onChange, placeholder }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:4, flex:1, minWidth:80 }}>
      <label style={labelStyle}>{label}</label>
      <input type="number" min="0" value={value}
        onChange={e=>onChange(e.target.value)}
        placeholder={placeholder}
        style={inputStyle({ width:"100%", boxSizing:"border-box" })} />
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div style={{ flex:1, background:C.bg, borderRadius:10, padding:"10px 12px",
                  border:`1px solid ${C.border}`, textAlign:"center" }}>
      <div style={{ color:C.muted, fontSize:11, marginBottom:4 }}>{label}</div>
      <div style={{ color:C.tan, fontWeight:700, fontSize:15 }}>{value}</div>
    </div>
  );
}
