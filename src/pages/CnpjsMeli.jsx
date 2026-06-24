import { useState } from 'react'
import { CNPJS_MELI } from '../lib/cnpjsMeli'

function BtnCopiar({ valor }) {
  const [ok, setOk] = useState(false)
  function copiar(e) {
    e.stopPropagation()
    navigator.clipboard.writeText(String(valor).replace(/\D/g, ''))
    setOk(true)
    setTimeout(() => setOk(false), 1500)
  }
  return (
    <button className="btn-copiar" onClick={copiar} title="Copiar CNPJ sem formatação">
      {ok ? '✓' : '⧉'}
    </button>
  )
}

export default function CnpjsMeli() {
  const [busca, setBusca] = useState('')

  const lista = CNPJS_MELI.filter(i =>
    i.sigla.toLowerCase().includes(busca.toLowerCase()) ||
    i.facility.toLowerCase().includes(busca.toLowerCase()) ||
    i.cnpj.replace(/\D/g,'').includes(busca.replace(/\D/g,''))
  )

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>CNPJs Mercado Livre</h1>
          <div className="ph-sub">Tabela de referência — Siglas, Facilities e CNPJs MELI</div>
        </div>
      </div>

      <div className="filtros">
        <div className="search" style={{ maxWidth: 400 }}>
          <span className="search-ico">🔍</span>
          <input placeholder="Buscar sigla, facility ou CNPJ..." value={busca} onChange={e => setBusca(e.target.value)} />
        </div>
        <span className="cnt">{lista.length} registros</span>
      </div>

      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Sigla</th>
              <th>Facility</th>
              <th>CNPJ</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((item, i) => (
              <tr key={i}>
                <td><strong>{item.sigla}</strong></td>
                <td>{item.facility}</td>
                <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                  {item.cnpj || <span style={{ color: 'var(--txt3)' }}>—</span>}
                </td>
                <td>
                  {item.cnpj && item.cnpj !== 'XXXXXX' && (
                    <BtnCopiar valor={item.cnpj} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
