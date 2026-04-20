import React, { useState } from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { Vendors } from '../../api/vendors/vendors';
import { Sales } from '../../api/sales/sales';

export default function ReportPage() {
  const today     = new Date().toISOString().slice(0, 10);
  const firstDay  = today.slice(0, 7) + '-01';

  const [filters, setFilters] = useState({ vendorId: '', desde: firstDay, hasta: today });
  const [applied, setApplied] = useState({ vendorId: '', desde: firstDay, hasta: today });

  const { vendors, sales, loading } = useTracker(() => {
    const h1 = Meteor.subscribe('vendors.all');
    const h2 = Meteor.subscribe('sales.byRange', {
      vendorId: applied.vendorId || null,
      desde:    applied.desde    || null,
      hasta:    applied.hasta    || null,
    });
    return {
      loading: !h1.ready() || !h2.ready(),
      vendors: Vendors.find({}, { sort: { nombre: 1 } }).fetch(),
      sales:   Sales.find(buildQuery(applied), { sort: { fecha: -1 } }).fetch(),
    };
  }, [applied]);

  function set(field, val) {
    setFilters(f => ({ ...f, [field]: val }));
  }

  function genReport() {
    setApplied({ ...filters });
  }

  // ── métricas globales ──────────────────────────────────────────────────────
  const totalVentas    = sales.reduce((a, s) => a + s.monto, 0);
  const totalGanancias = sales.reduce((a, s) => a + s.ganancia, 0);
  const numVentas      = sales.length;

  // ── agrupar por vendedor ───────────────────────────────────────────────────
  const byVendor = {};
  sales.forEach(s => {
    if (!byVendor[s.vendorId]) {
      byVendor[s.vendorId] = { ventas: 0, monto: 0, ganancias: 0 };
    }
    byVendor[s.vendorId].ventas++;
    byVendor[s.vendorId].monto    += s.monto;
    byVendor[s.vendorId].ganancias += s.ganancia;
  });

  const rows = Object.entries(byVendor).sort((a, b) => b[1].monto - a[1].monto);
  const maxMonto = rows.length ? Math.max(...rows.map(r => r[1].monto)) : 1;

  function vendorName(id) {
    return vendors.find(v => v._id === id)?.nombre || 'Desconocido';
  }

  return (
    <div>
      {/* Filtros */}
      <div style={card}>
        <p style={sectionTitle}>Filtrar por rango de fechas</p>
        <div style={row}>
          <Field label="Vendedor">
            <select value={filters.vendorId} onChange={e => set('vendorId', e.target.value)}>
              <option value="">Todos</option>
              {vendors.map(v => (
                <option key={v._id} value={v._id}>{v.nombre}</option>
              ))}
            </select>
          </Field>
          <Field label="Desde">
            <input type="date" value={filters.desde} onChange={e => set('desde', e.target.value)} />
          </Field>
          <Field label="Hasta">
            <input type="date" value={filters.hasta} onChange={e => set('hasta', e.target.value)} />
          </Field>
        </div>
        <button style={btnPrimary} onClick={genReport}>Generar reporte</button>
      </div>

      {/* Métricas globales */}
      {!loading && (
        <>
          <div style={metricGrid}>
            <Metric label="Total ventas"       value={`$${totalVentas.toFixed(2)}`} />
            <Metric label="Total comisiones"   value={`$${totalGanancias.toFixed(2)}`} color="#16a34a" />
            <Metric label="Transacciones"      value={numVentas} />
            <Metric label="Vendedores activos" value={rows.length} />
          </div>

          {/* Detalle por vendedor */}
          {rows.length === 0 ? (
            <p style={empty}>No hay ventas en el período seleccionado.</p>
          ) : (
            <>
              <p style={{ ...sectionTitle, marginBottom: 10 }}>Detalle por vendedor</p>
              {rows.map(([vid, data]) => {
                const pct = Math.round((data.monto / maxMonto) * 100);
                return (
                  <div key={vid} style={reportRow}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>
                        {vendorName(vid)}
                      </div>
                      <div style={barWrap}>
                        <div style={{ ...bar, width: `${pct}%` }} />
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', minWidth: 130 }}>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>
                        ${data.monto.toFixed(2)}
                      </div>
                      <div style={{ fontSize: 12, color: '#16a34a' }}>
                        Com. ${data.ganancias.toFixed(2)}
                      </div>
                      <div style={{ fontSize: 11, color: '#aaa' }}>
                        {data.ventas} venta{data.ventas !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Tabla detalle de ventas */}
              <p style={{ ...sectionTitle, marginTop: '1.5rem', marginBottom: 10 }}>
                Ventas del período
              </p>
              <table style={table}>
                <thead>
                  <tr>
                    {['Fecha', 'Vendedor', 'Producto', 'Monto', 'Comisión', 'Ganancia'].map(h => (
                      <th key={h} style={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sales.map(s => (
                    <tr key={s._id} style={{ borderBottom: '1px solid #f1f1f1' }}>
                      <td style={td}>{s.fecha}</td>
                      <td style={td}>{vendorName(s.vendorId)}</td>
                      <td style={td}>{s.producto}</td>
                      <td style={{ ...td, fontWeight: 500 }}>${s.monto.toFixed(2)}</td>
                      <td style={{ ...td, color: '#64748b' }}>{s.comision}%</td>
                      <td style={{ ...td, color: '#16a34a', fontWeight: 500 }}>${s.ganancia.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: '2px solid #e5e5e5', background: '#fafafa' }}>
                    <td colSpan={3} style={{ ...td, fontWeight: 600 }}>Total</td>
                    <td style={{ ...td, fontWeight: 600 }}>${totalVentas.toFixed(2)}</td>
                    <td style={td} />
                    <td style={{ ...td, fontWeight: 600, color: '#16a34a' }}>${totalGanancias.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </>
          )}
        </>
      )}

      {loading && <p style={empty}>Cargando...</p>}
    </div>
  );
}

// ── helpers ───────────────────────────────────────────────────────────────────
function buildQuery({ vendorId, desde, hasta }) {
  const q = {};
  if (vendorId) q.vendorId = vendorId;
  if (desde || hasta) {
    q.fecha = {};
    if (desde) q.fecha.$gte = desde;
    if (hasta) q.fecha.$lte = hasta;
  }
  return q;
}

function Metric({ label, value, color = '#111' }) {
  return (
    <div style={metricCard}>
      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, color }}>{value}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
      <label style={labelStyle}>{label}</label>
      {React.cloneElement(children, {
        style: { fontSize: 14, padding: '7px 10px', borderRadius: 6, border: '1px solid #ddd', width: '100%' }
      })}
    </div>
  );
}

// ── estilos ───────────────────────────────────────────────────────────────────
const card        = { background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: '1rem 1.25rem', marginBottom: '1rem' };
const sectionTitle = { fontSize: 15, fontWeight: 500, marginBottom: 12 };
const row         = { display: 'flex', gap: 12, marginBottom: 12 };
const empty       = { textAlign: 'center', color: '#aaa', fontSize: 14, padding: '2rem' };
const labelStyle  = { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em' };
const btnPrimary  = { background: '#111', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontSize: 14, cursor: 'pointer', fontWeight: 500 };
const metricGrid  = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: '1.25rem' };
const metricCard  = { background: '#f8f8f8', borderRadius: 8, padding: '0.9rem 1rem' };
const reportRow   = { display: 'flex', alignItems: 'center', gap: 16, padding: '10px 14px', border: '1px solid #eee', borderRadius: 8, marginBottom: 6 };
const barWrap     = { height: 6, background: '#e5e5e5', borderRadius: 3, marginTop: 4 };
const bar         = { height: 6, background: '#378ADD', borderRadius: 3, transition: 'width 0.4s ease' };
const table       = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
const th          = { textAlign: 'left', padding: '8px 10px', fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '1px solid #e5e5e5' };
const td          = { padding: '9px 10px', color: '#333' };