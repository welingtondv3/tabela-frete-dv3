import { useState } from 'react'
import { CNPJS_MELI } from '../lib/cnpjsMeli'

export default function CnpjsMeli() {
  const [busca, setBusca] = useState('')

  const lista = CNPJS_MELI.filter(i =>
    i.sigla.toLowerCase().includes(busca.toLowerCase()) ||
    i.facility.toLowerCase().includes(busca.toLowerCase()) ||
    i.cnpj.includes(busca)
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
