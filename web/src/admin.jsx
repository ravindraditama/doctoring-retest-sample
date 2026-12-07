import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFECTS, Header } from './common.jsx';

const COLS = [['No', 'No'], ['Date / Time', 'Tanggal / Waktu'], ['Shift', 'Shift'], ['Operator', 'Operator'], ['PO Number', 'Nomor PO'],
  ['Reel Number', 'Nomor Reel'], ['Defect Type', 'Jenis Defect'], ['Defect Position', 'Posisi Defect'], ['Remark', 'Keterangan'], ['', '']];
const defectText = r => r.defect_types.split(',').map(c => c === 'OTHER' ? `Other: ${r.defect_other || '-'}` : (DEFECTS.find(d => d.code === c)?.en || c));

function App() {
  const [key, setKey] = useState(sessionStorage.getItem('qckey') || '');
  const [rows, setRows] = useState([]);
  const [fl, setFl] = useState({ q: '', shift: '', from: '', to: '', defect: '' });
  const [msg, setMsg] = useState('');
  const set = (k, v) => setFl(s => ({ ...s, [k]: v }));

  const load = useCallback(async () => {
    const qs = new URLSearchParams(Object.entries(fl).filter(([, v]) => v)).toString();
    const r = await fetch('/api/samples?' + qs, { headers: { 'x-admin-key': key } });
    if (r.status === 401) { sessionStorage.removeItem('qckey'); setKey(''); setMsg('Wrong key / Kunci salah'); return; }
    setRows(await r.json());
  }, [fl, key]);
  useEffect(() => { if (key) load(); }, [key, load]);

  const del = async id => {
    if (!confirm('Delete this record? / Hapus data ini?')) return;
    await fetch('/api/samples/' + id, { method: 'DELETE', headers: { 'x-admin-key': key } }); load();
  };
  const csv = () => {
    const h = ['Date', 'Shift', 'Operator', 'PO', 'Reel', 'Defect', 'Position', 'Remark'];
    const body = rows.map(r => [r.created_at, r.shift, r.operator_name, r.po_number, r.reel_number, defectText(r).join('; '), r.defect_position, r.remark]
      .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [h.join(','), ...body].join('\n')], { type: 'text/csv' }));
    a.download = 'retest-sample.csv'; a.click();
  };

  if (!key) return (<><Header title="QC Admin - Retest Doctoring" sub="Admin QC - Hasil Retest Doctoring" />
    <div className="wrap"><div className="card"><div className="q">Admin Key</div><div className="sub">Kunci Admin</div>
      <form onSubmit={e => { e.preventDefault(); const k = e.target.k.value; sessionStorage.setItem('qckey', k); setKey(k); setMsg(''); }}>
        <input name="k" type="password" autoFocus /><br /><br /><button className="btn">Login / Masuk</button>{msg && <div className="err">{msg}</div>}</form></div></div></>);

  return (<><Header title="QC Admin - Retest Doctoring Results" sub="Hasil Retest Doctoring (Admin / Analis QC)" />
    <div className="wrap wide">
      <div className="bar">
        <div><label>Search / Cari (Operator, PO, Reel)</label><input type="text" value={fl.q} onChange={e => set('q', e.target.value)} /></div>
        <div><label>Shift</label><select value={fl.shift} onChange={e => set('shift', e.target.value)}><option value="">All / Semua</option><option>1</option><option>2</option><option>3</option></select></div>
        <div><label>From / Dari</label><input type="date" value={fl.from} onChange={e => set('from', e.target.value)} /></div>
        <div><label>To / Sampai</label><input type="date" value={fl.to} onChange={e => set('to', e.target.value)} /></div>
        <div><label>Defect</label><select value={fl.defect} onChange={e => set('defect', e.target.value)}><option value="">All / Semua</option>{DEFECTS.map(d => <option key={d.code} value={d.code}>{d.en}</option>)}<option value="OTHER">Other / Lainnya</option></select></div>
        <button className="btn ghost" onClick={load}>Refresh</button><button className="btn" onClick={csv}>Export CSV</button>
      </div>
      <p className="stat">{rows.length} records / data</p>
      <div className="tw"><table><thead><tr>{COLS.map(([e, i], k) => <th key={k}>{e}<small>{i}</small></th>)}</tr></thead>
        <tbody>{rows.map((r, n) => <tr key={r.id}><td>{n + 1}</td><td>{r.created_at}</td><td>{r.shift || '-'}</td><td>{r.operator_name}</td><td>{r.po_number}</td><td>{r.reel_number}</td>
          <td>{defectText(r).map(t => <span className="tag" key={t}>{t}</span>)}</td><td>{r.defect_position}</td><td>{r.remark}</td>
          <td><button className="btn ghost sm" onClick={() => del(r.id)}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan="10" style={{ textAlign: 'center', color: '#6b7c88' }}>No data / Belum ada data</td></tr>}</tbody></table></div>
    </div></>);
}
createRoot(document.getElementById('root')).render(<App />);
