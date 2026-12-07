import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFECTS, Header, Label } from './common.jsx';

const empty = { shift: '', operator: '', po: '', reel: '', defects: [], defectOther: '', position: '', remark: '' };

function App() {
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const toggle = c => set('defects', f.defects.includes(c) ? f.defects.filter(x => x !== c) : [...f.defects, c]);

  const submit = async e => {
    e.preventDefault(); setErr(''); setDone(false);
    if (f.defects.includes('OTHER') && !f.defectOther.trim())
      return setErr('Please write the other defect. / Mohon tulis defect lainnya.');
    if (!f.operator.trim() || !f.po.trim() || !f.reel.trim() || !f.defects.length || !f.position.trim())
      return setErr('Please fill all required fields. / Mohon lengkapi semua kolom wajib.');
    const r = await fetch('/api/samples', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    if (r.ok) { setDone(true); setF(empty); window.scrollTo(0, 0); } else setErr('Submit failed. / Gagal mengirim.');
  };
  const text = (k, n, en, id, req) => (
    <div className="card"><Label n={n} en={en} id={id} req={req} />
      <input type="text" placeholder="Enter your answer / Masukkan jawaban" value={f[k]} onChange={e => set(k, e.target.value)} /></div>);

  return (<>
    <Header title="Retest Sample Receiving Form - QC" sub="Form Serah Terima Sampel Retest Doctoring - QC" />
    <form className="wrap" onSubmit={submit}>
      {done && <div className="ok">Submitted successfully. / Berhasil dikirim. Terima kasih!</div>}
      <div className="card"><Label n="1" en="Shift" id="Shift" />
        {[1, 2, 3].map(s => <label className="opt" key={s}><input type="radio" name="shift" checked={f.shift === String(s)} onChange={() => set('shift', String(s))} />{s}</label>)}</div>
      {text('operator', 2, 'Operator Name', 'Nama Operator', true)}
      {text('po', 3, 'PO Number', 'Nomor PO', true)}
      {text('reel', 4, 'Reel Number', 'Nomor Reel', true)}
      <div className="card"><Label n="5" en="Defect Type" id="Jenis Defect" req />
        {DEFECTS.map(d => <label className="opt" key={d.code}><input type="checkbox" checked={f.defects.includes(d.code)} onChange={() => toggle(d.code)} /><span>{d.en}<br /><small>{d.id}</small></span></label>)}
        <label className="opt"><input type="checkbox" checked={f.defects.includes('OTHER')}
          onChange={() => { toggle('OTHER'); if (f.defects.includes('OTHER')) set('defectOther', ''); }} />
          <span>Other<br /><small>Lainnya (tulis manual / write manually)</small></span></label>
        <input type="text" placeholder="Enter your answer / Masukkan jawaban" value={f.defectOther} style={{ marginTop: 6 }}
          onChange={e => { const v = e.target.value; set('defectOther', v);
            set('defects', v.trim() ? [...new Set([...f.defects, 'OTHER'])] : f.defects.filter(x => x !== 'OTHER')); }} /></div>
      {text('position', 6, 'Defect Position', 'Posisi Defect', true)}
      {text('remark', 7, 'Remark', 'Keterangan', false)}
      {err && <div className="err">{err}</div>}
      <button className="btn" type="submit">Submit / Kirim</button>
    </form></>);
}
createRoot(document.getElementById('root')).render(<App />);
