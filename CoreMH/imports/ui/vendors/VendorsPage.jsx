import React, { useState } from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { Vendors } from '../../api/vendors/vendors';
import { Sales } from '../../api/sales/sales';

export default function VendorsPage() {
  const [form, setForm] = useState({ nombre: '', email: '', tel: '', zona: '' });
  const [msg, setMsg]   = useState(null);

  const { vendors, sales, loading } = useTracker(() => {
    const h1 = Meteor.subscribe('vendors.all');
    const h2 = Meteor.subscribe('sales.all');
    return {
      loading:  !h1.ready() || !h2.ready(),
      vendors:  Vendors.find({}, { sort: { creadoEn: -1 } }).fetch(),
      sales:    Sales.find().fetch(),
    };
  }, []);

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }));
  }

  function handleSubmit() {
    if (!form.nombre.trim()) return flash('El nombre es requerido', 'error');
    Meteor.call('vendors.insert', form, (err) => {
      if (err) return flash(err.reason, 'error');
      setForm({ nombre: '', email: '', tel: '', zona: '' });
      flash('Vendedor registrado', 'success');
    });
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar este vendedor?')) return;
    Meteor.call('vendors.remove', id);
  }

  function flash(text, type) {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3000);
  }

  function salesOf(vendorId) {
    return sales.filter(s => s.vendorId === vendorId);
  }

  return (
    <div>
      {/* Formulario */}
      <div style={card}>
        <p style={sectionTitle}>Nuevo vendedor</p>

        {msg && <div style={msgStyle(msg.type)}>{msg.text}</div>}

        <div style={row}>
          <Field label="Nombre completo">
            <input value={form.nombre} onChange={e => set('nombre', e.target.value)}
              placeholder="Carlos Méndez" />
          </Field>
          <Field label="Correo">
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
              placeholder="correo@ejemplo.com" />
          </Field>
        </div>
        <div style={row}>
          <Field label="Teléfono">
            <input value={form.tel} onChange={e => set('tel', e.target.value)}
              placeholder="+593 99..." />
          </Field>
          <Field label="Zona / Región">
            <input value={form.zona} onChange={e => set('zona', e.target.value)}
              placeholder="Quito Norte" />
          </Field>
        </div>

        <button style={btnPrimary} onClick={handleSubmit}>+ Registrar vendedor</button>
      </div>

      {/* Lista */}
      <p style={{ ...sectionTitle, marginBottom: 10 }}>
        Vendedores registrados ({loading ? '...' : vendors.length})
      </p>

      {!loading && vendors.length === 0 && (
        <p style={empty}>No hay vendedores aún.</p>
      )}

      {vendors.map((v, i) => {
        const vs   = salesOf(v._id);
        const total = vs.reduce((a, s) => a + s.monto, 0);
        const initials = v.nombre.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
        const bg = COLORS[i % COLORS.length];

        return (
          <div key={v._id} style={sellerRow}>
            <div style={{ ...avatar, background: bg.bg, color: bg.col }}>{initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{v.nombre}</div>
              <div style={{ fontSize: 12, color: '#888' }}>
                {v.zona || 'Sin zona'}{v.email ? ` · ${v.email}` : ''}
              </div>
            </div>
            <div style={{ textAlign: 'right', marginRight: 12 }}>
              <div style={{ fontWeight: 500, fontSize: 14 }}>${total.toFixed(2)}</div>
              <div style={{ fontSize: 11, color: '#aaa' }}>{vs.length} venta{vs.length !== 1 ? 's' : ''}</div>
            </div>
            <button style={btnDanger} onClick={() => handleDelete(v._id)}>Eliminar</button>
          </div>
        );
      })}
    </div>
  );
}

// ── sub-componente Field ──────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
      <label style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </label>
      {React.cloneElement(children, {
        style: { fontSize: 14, padding: '7px 10px', borderRadius: 6, border: '1px solid #ddd', width: '100%' }
      })}
    </div>
  );
}

// ── estilos ───────────────────────────────────────────────────────────────────
const COLORS = [
  { bg: '#E6F1FB', col: '#185FA5' },
  { bg: '#E1F5EE', col: '#0F6E56' },
  { bg: '#FAEEDA', col: '#854F0B' },
  { bg: '#FBEAF0', col: '#993556' },
];

const card        = { background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: '1rem 1.25rem', marginBottom: '1rem' };
const sectionTitle = { fontSize: 15, fontWeight: 500, marginBottom: 12 };
const row         = { display: 'flex', gap: 12, marginBottom: 12 };
const sellerRow   = { display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '1px solid #eee', borderRadius: 8, marginBottom: 6 };
const avatar      = { width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500, fontSize: 14, flexShrink: 0 };
const empty       = { textAlign: 'center', color: '#aaa', fontSize: 14, padding: '2rem' };
const btnPrimary  = { background: '#111', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontSize: 14, cursor: 'pointer', fontWeight: 500 };
const btnDanger   = { background: 'none', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: 6, padding: '5px 10px', fontSize: 12, cursor: 'pointer' };

function msgStyle(type) {
  return { fontSize: 13, padding: '8px 12px', borderRadius: 6, marginBottom: 12,
    background: type === 'success' ? '#EAF3DE' : '#FCEBEB',
    color:      type === 'success' ? '#3B6D11'  : '#A32D2D' };
}