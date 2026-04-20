import React, { useState } from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { Vendors } from '../../api/vendors/vendors';
import { Sales } from '../../api/sales/sales';

export default function SalesPage() {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    vendorId: '', fecha: today, producto: '', monto: '', comision: '10',
  });
  const [msg, setMsg] = useState(null);

  const { vendors, sales, loading } = useTracker(() => {
    const h1 = Meteor.subscribe('vendors.all');
    const h2 = Meteor.subscribe('sales.all');
    return {
      loading: !h1.ready() || !h2.ready(),
      vendors: Vendors.find({}, { sort: { nombre: 1 } }).fetch(),
      sales:   Sales.find({}, { sort: { creadoEn: -1 } }).fetch(),
    };
  }, []);

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }));
  }

  function handleSubmit() {
    if (!form.vendorId)            return flash('Selecciona un vendedor', 'error');
    if (!form.fecha)               return flash('La fecha es requerida', 'error');
    if (!form.monto || Number(form.monto) <= 0) return flash('El monto debe ser mayor a 0', 'error');

    Meteor.call('sales.insert', {
      ...form,
      monto:    Number(form.monto),
      comision: Number(form.comision || 0),
    }, (err) => {
      if (err) return flash(err.reason, 'error');
      setForm({ vendorId: '', fecha: today, producto: '', monto: '', comision: '10' });
      flash('Venta registrada exitosamente', 'success');
    });
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar esta venta?')) return;
    Meteor.call('sales.remove', id);
  }

  function flash(text, type) {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3000);
  }

  function vendorName(id) {
    return vendors.find(v => v._id === id)?.nombre || 'Desconocido';
  }

  const ganancia = form.monto && form.comision
    ? (Number(form.monto) * Number(form.comision) / 100).toFixed(2)
    : '0.00';

  return (
    <div>
      {/* Formulario */}
      <div style={card}>
        <p style={sectionTitle}>Nueva venta</p>

        {msg && <div style={msgStyle(msg.type)}>{msg.text}</div>}

        <div style={row}>
          <Field label="Vendedor">
            <select value={form.vendorId} onChange={e => set('vendorId', e.target.value)}>
              <option value="">Selecciona un vendedor</option>
              {vendors.map(v => (
                <option key={v._id} value={v._id}>{v.nombre}</option>
              ))}
            </select>
          </Field>
          <Field label="Fecha">
            <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} />
          </Field>
        </div>

        <div style={row}>
          <Field label="Producto / Descripción">
            <input
              value={form.producto}
              onChange={e => set('producto', e.target.value)}
              placeholder="Ej. Laptop HP"
            />
          </Field>
        </div>

        <div style={row}>
          <Field label="Monto ($)">
            <input
              type="number" min="0" step="0.01"
              value={form.monto}
              onChange={e => set('monto', e.target.value)}
              placeholder="0.00"
            />
          </Field>
          <Field label="Comisión (%)">
            <input
              type="number" min="0" max="100"
              value={form.comision}
              onChange={e => set('comision', e.target.value)}
              placeholder="10"
            />
          </Field>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 4 }}>
            <label style={labelStyle}>Ganancia estimada</label>
            <div style={gananciaBadge}>${ganancia}</div>
          </div>
        </div>

        <button style={btnPrimary} onClick={handleSubmit}>+ Registrar venta</button>
      </div>

      {/* Lista de ventas */}
      <p style={{ ...sectionTitle, marginBottom: 10 }}>
        Últimas ventas ({loading ? '...' : sales.length})
      </p>

      {!loading && sales.length === 0 && (
        <p style={empty}>No hay ventas registradas aún.</p>
      )}

      {sales.map(s => (
        <div key={s._id} style={saleRow}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <span style={{ fontWeight: 500, fontSize: 14 }}>{vendorName(s.vendorId)}</span>
              <span style={chip}>{s.fecha}</span>
            </div>
            <div style={{ fontSize: 12, color: '#888' }}>{s.producto}</div>
          </div>

          <div style={{ textAlign: 'right', marginRight: 12 }}>
            <div style={{ fontWeight: 500, fontSize: 15 }}>${s.monto.toFixed(2)}</div>
            <div style={{ fontSize: 11, color: '#16a34a' }}>
              Com. ${s.ganancia.toFixed(2)} ({s.comision}%)
            </div>
          </div>

          <button style={btnDanger} onClick={() => handleDelete(s._id)}>Eliminar</button>
        </div>
      ))}
    </div>
  );
}

// ── Field ─────────────────────────────────────────────────────────────────────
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
const card         = { background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: '1rem 1.25rem', marginBottom: '1rem' };
const sectionTitle = { fontSize: 15, fontWeight: 500, marginBottom: 12 };
const row          = { display: 'flex', gap: 12, marginBottom: 12 };
const saleRow      = { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', border: '1px solid #eee', borderRadius: 8, marginBottom: 6 };
const empty        = { textAlign: 'center', color: '#aaa', fontSize: 14, padding: '2rem' };
const labelStyle   = { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em' };
const btnPrimary   = { background: '#111', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontSize: 14, cursor: 'pointer', fontWeight: 500 };
const btnDanger    = { background: 'none', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: 6, padding: '5px 10px', fontSize: 12, cursor: 'pointer' };
const chip         = { fontSize: 11, background: '#f1f5f9', color: '#64748b', borderRadius: 999, padding: '2px 8px' };
const gananciaBadge = { fontSize: 16, fontWeight: 600, color: '#16a34a', padding: '7px 10px', background: '#f0fdf4', borderRadius: 6, border: '1px solid #bbf7d0' };

function msgStyle(type) {
  return {
    fontSize: 13, padding: '8px 12px', borderRadius: 6, marginBottom: 12,
    background: type === 'success' ? '#EAF3DE' : '#FCEBEB',
    color:      type === 'success' ? '#3B6D11'  : '#A32D2D',
  };
}