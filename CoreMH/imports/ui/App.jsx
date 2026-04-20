import React, { useState } from 'react';
import VendorsPage from './vendors/VendorsPage';
import SalesPage from './sales/SalesPage';
import ReportPage from './reports/ReportPage';

const TABS = [
  { key: 'vendors', label: 'Vendedores' },
  { key: 'sales',   label: 'Registrar venta' },
  { key: 'report',  label: 'Reporte' },
];

export default function App() {
  const [tab, setTab] = useState('vendors');

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '1.5rem 1rem' }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: '1.25rem' }}>
        MiniCoreMH
      </h1>

      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid #e5e5e5', marginBottom: '1.5rem' }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              background: 'none', border: 'none', padding: '8px 16px',
              fontSize: 14, cursor: 'pointer',
              color: tab === t.key ? '#111' : '#888',
              borderBottom: tab === t.key ? '2px solid #111' : '2px solid transparent',
              fontWeight: tab === t.key ? 500 : 400,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'vendors' && <VendorsPage />}
      {tab === 'sales'   && <SalesPage />}
      {tab === 'report'  && <ReportPage />}
    </div>
  );
}