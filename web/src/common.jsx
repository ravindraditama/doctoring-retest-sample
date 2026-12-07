import './styles.css';
export const DEFECTS = [
  { code: 'F200', en: 'F200 Grammage Decor', id: 'F200 Gramatur Dekor' },
  { code: 'F201', en: 'F201 Grammage Laminate', id: 'F201 Gramatur Laminasi' },
  { code: 'F202', en: 'F202 Grammage Inner', id: 'F202 Gramatur Inner (Dalam)' },
  { code: 'F221', en: 'F221 Adhesion Decor', id: 'F221 Daya Rekat Dekor' },
  { code: 'F222/F225', en: 'F222/F225 Adhesion Laminate', id: 'F222/F225 Daya Rekat Laminasi' },
  { code: 'F223/F224', en: 'F223/F224 Adhesion Inner', id: 'F223/F224 Daya Rekat Inner (Dalam)' },
];
export const Header = ({ title, sub }) => (
  <div className="top"><img src="/lamipak-logo.png" alt="Lamipak" />
    <h1>{title}<small>{sub}</small></h1></div>
);
export const Label = ({ n, en, id, req }) => (
  <div><div className="q">{n}. {en} {req && <i>*</i>}</div><div className="sub">{id}</div></div>
);
