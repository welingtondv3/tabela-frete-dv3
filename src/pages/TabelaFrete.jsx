import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getTipo } from '../lib/tiposTransporte'
import { useAuth } from '../lib/AppContext'

const PG = 100

// ── Formatadores ──────────────────────────────────────────
function fmtCEP(v) {
  if (!v) return '-'
  return String(v).padStart(8, '0').replace(/(\d{5})(\d{3})/, '$1-$2')
}
function rawCEP(v) {
  if (!v) return ''
  return String(v).padStart(8, '0')
}

function fmtMoeda(v) {
  if (v === null || v === undefined || v === '') return '-'
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function rawNum(v) {
  if (v === null || v === undefined) return ''
  return Number(v).toFixed(2).replace('.', ',')
}

function fmtGris(v) {
  if (v === null || v === undefined || v === '') return '-'
  return `${Number(v).toFixed(2).replace('.', ',')}%`
}

// ── Botão copiar ──────────────────────────────────────────
function BtnCopiar({ valor, titulo }) {
  const [ok, setOk] = useState(false)
  function copiar(e) {
    e.stopPropagation()
    navigator.clipboard.writeText(String(valor))
    setOk(true)
    setTimeout(() => setOk(false), 1500)
  }
  return (
    <button className="btn-copiar" onClick={copiar} title={titulo || 'Copiar'}>
      {ok ? '✓' : '⧉'}
    </button>
  )
}

// ── Célula CEP com copiar ─────────────────────────────────
function CelCEP({ ini, fim }) {
  const raw = fim && fim !== ini
    ? `${rawCEP(ini)} ${rawCEP(fim)}`
    : rawCEP(ini)
  return (
    <div className="cel-com-copiar">
      <span className="cel-cep">
        {fim && fim !== ini
          ? <>{fmtCEP(ini)}<span className="cep-sep">→</span>{fmtCEP(fim)}</>
          : fmtCEP(ini)}
      </span>
      <BtnCopiar valor={raw} titulo="Copiar CEP sem formatação" />
    </div>
  )
}

// ── Célula valor com copiar ───────────────────────────────
function CelValor({ v, classe }) {
  if (!v && v !== 0) return <span style={{ color: 'var(--txt3)' }}>-</span>
  return (
    <div className="cel-com-copiar">
      <span className={classe}>{fmtMoeda(v)}</span>
      <BtnCopiar valor={rawNum(v)} titulo="Copiar valor sem formatação" />
    </div>
  )
}

function CelGris({ v }) {
  if (v === null || v === undefined || v === '') return <span style={{ color: 'var(--txt3)' }}>-</span>
  return (
    <div className="cel-com-copiar">
      <span className="cel-gris">{fmtGris(v)}</span>
      <BtnCopiar valor={String(v).replace('.', ',')} titulo="Copiar GRIS sem formatação" />
    </div>
  )
}

// ── Componente principal ──────────────────────────────────
export default function TabelaFrete() {
  const { isAdmin } = useAuth()
  const [dados, setDados] = useState([])
  const [total, setTotal] = useState(0)
  const [pg, setPg] = useState(0)
  const [load, setLoad] = useState(true)
  const [busca, setBusca] = useState('')
  const [origem, setOrigem] = useState('')
  const [destino, setDestino] = useState('')
  const [origens, setOrigens] = useState([])
  const [destinos, setDestinos] = useState([])
  const [det, setDet] = useState(null)

  useEffect(() => { carregarListas() }, [])
  useEffect(() => { setPg(0) }, [busca, origem, destino])
  useEffect(() => { carregar() }, [pg, busca, origem, destino])

  async function carregarListas() {
    const { data: o } = await supabase.from('tabela_frete').select('descricao_origem').not('descricao_origem', 'is', null).order('descricao_origem')
    const { data: d } = await supabase.from('tabela_frete').select('descricao_destino').not('descricao_destino', 'is', null).order('descricao_destino')
    setOrigens([...new Set((o || []).map(r => r.descricao_origem))])
    setDestinos([...new Set((d || []).map(r => r.descricao_destino))])
  }

  async function carregar() {
    setLoad(true)
    let q = supabase.from('tabela_frete').select('*', { count: 'exact' })
    if (busca) q = q.or(`descricao_percurso.ilike.%${busca}%,descricao_origem.ilike.%${busca}%,descricao_destino.ilike.%${busca}%`)
    if (origem) q = q.eq('descricao_origem', origem)
    if (destino) q = q.eq('descricao_destino', destino)
    q = q.range(pg * PG, (pg + 1) * PG - 1).order('descricao_percurso')
    const { data, count } = await q
    setDados(data || [])
    setTotal(count || 0)
    setLoad(false)
  }

  async function exportar() {
    const { data } = await supabase.from('tabela_frete').select('*').order('descricao_percurso')
    if (!data) return
    const cab = ['Percurso','Origem','CEP Ini Origem','CEP Fim Origem','Destino','CEP Ini Destino','CEP Fim Destino','Frete Peso','GRIS','Pedágio','Tipo Transporte']
    const linhas = [cab, ...data.map(r => [
      r.descricao_percurso, r.descricao_origem, r.cep_ini_origem, r.cep_fim_origem,
      r.descricao_destino, r.cep_ini_destino, r.cep_fim_destino,
      r.frete_peso ?? '', r.gris ?? '', r.pedagio ?? '',
      getTipo(r.tipo_transporte)
    ])]
    const csv = linhas.map(l => l.map(v => `"${String(v||'').replace(/"/g,'""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `tabela_frete_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
  }

  const totalPg = Math.ceil(total / PG)

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Tabela de Frete</h1>
          <div className="ph-sub">MERCADO LIVRE 2024 · Tabela 986 · {total.toLocaleString('pt-BR')} registros</div>
        </div>
        {isAdmin && <button className="btn-exp" onClick={exportar}>📊 Exportar Excel</button>}
      </div>

      <div className="filtros">
        <div className="search">
          <span className="search-ico">🔍</span>
          <input placeholder="Buscar percurso, cidade ou CEP..." value={busca} onChange={e => setBusca(e.target.value)} />
        </div>
        <select value={origem} onChange={e => setOrigem(e.target.value)}>
          <option value="">Todas as origens</option>
          {origens.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <select value={destino} onChange={e => setDestino(e.target.value)}>
          <option value="">Todos os destinos</option>
          {destinos.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {(busca || origem || destino) && (
          <button className="btn-limpar" onClick={() => { setBusca(''); setOrigem(''); setDestino('') }}>✕ Limpar</button>
        )}
        <span className="cnt">{total.toLocaleString('pt-BR')} registros</span>
      </div>

      <div className="tbl-wrap">
        {load ? <div className="loading">Carregando...</div> : dados.length === 0 ? (
          <div className="empty">Nenhum registro encontrado.</div>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Percurso</th>
                <th>Origem</th>
                <th>CEP Origem</th>
                <th>Destino</th>
                <th>CEP Destino</th>
                <th>Frete Peso</th>
                <th>GRIS</th>
                <th>Pedágio</th>
                <th>Tipo Transporte</th>
              </tr>
            </thead>
            <tbody>
              {dados.map((r, i) => (
                <tr key={i} onClick={() => setDet(r)} style={{ cursor: 'pointer' }}>
                  <td><strong>{r.descricao_percurso}</strong></td>
                  <td>{r.descricao_origem}</td>
                  <td><CelCEP ini={r.cep_ini_origem} fim={r.cep_fim_origem} /></td>
                  <td>{r.descricao_destino}</td>
                  <td><CelCEP ini={r.cep_ini_destino} fim={r.cep_fim_destino} /></td>
                  <td><CelValor v={r.frete_peso} classe="cel-valor" /></td>
                  <td><CelGris v={r.gris} /></td>
                  <td><CelValor v={r.pedagio} classe="cel-ped" /></td>
                  <td className="cel-tipo">{getTipo(r.tipo_transporte)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPg > 1 && (
        <div className="pag">
          <button disabled={pg===0} onClick={() => setPg(0)}>«</button>
          <button disabled={pg===0} onClick={() => setPg(p=>p-1)}>‹</button>
          <span>Página {pg+1} de {totalPg}</span>
          <button disabled={pg>=totalPg-1} onClick={() => setPg(p=>p+1)}>›</button>
          <button disabled={pg>=totalPg-1} onClick={() => setPg(totalPg-1)}>»</button>
        </div>
      )}

      {/* Modal detalhe */}
      {det && (
        <div className="overlay" onClick={() => setDet(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-top">
              <h2>{det.descricao_percurso}</h2>
              <button onClick={() => setDet(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="det-grid">
                <div><span>Origem</span><strong>{det.descricao_origem}</strong></div>
                <div><span>Destino</span><strong>{det.descricao_destino}</strong></div>
                <div>
                  <span>CEP Origem</span>
                  <div className="cel-com-copiar">
                    <strong>{fmtCEP(det.cep_ini_origem)} → {fmtCEP(det.cep_fim_origem)}</strong>
                    <BtnCopiar valor={`${rawCEP(det.cep_ini_origem)} ${rawCEP(det.cep_fim_origem)}`} />
                  </div>
                </div>
                <div>
                  <span>CEP Destino</span>
                  <div className="cel-com-copiar">
                    <strong>{fmtCEP(det.cep_ini_destino)} → {fmtCEP(det.cep_fim_destino)}</strong>
                    <BtnCopiar valor={`${rawCEP(det.cep_ini_destino)} ${rawCEP(det.cep_fim_destino)}`} />
                  </div>
                </div>
                <div>
                  <span>Frete Peso</span>
                  <div className="cel-com-copiar">
                    <strong className="cel-valor">{fmtMoeda(det.frete_peso)}</strong>
                    <BtnCopiar valor={rawNum(det.frete_peso)} />
                  </div>
                </div>
                <div>
                  <span>GRIS</span>
                  <div className="cel-com-copiar">
                    <strong className="cel-gris">{fmtGris(det.gris)}</strong>
                    <BtnCopiar valor={det.gris ?? ''} />
                  </div>
                </div>
                <div>
                  <span>Pedágio</span>
                  <div className="cel-com-copiar">
                    <strong className="cel-ped">{fmtMoeda(det.pedagio)}</strong>
                    <BtnCopiar valor={rawNum(det.pedagio)} />
                  </div>
                </div>
                <div><span>Tipo Transporte</span><strong>{getTipo(det.tipo_transporte)}</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
