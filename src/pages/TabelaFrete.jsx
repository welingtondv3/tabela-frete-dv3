import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getTipo } from '../lib/tiposTransporte'
import { useAuth } from '../lib/AppContext'

const PG = 100

function cep(v) {
  if (!v) return '-'
  return String(v).padStart(8, '0').replace(/(\d{5})(\d{3})/, '$1-$2')
}

function moeda(v) {
  if (!v && v !== 0) return '-'
  return (Number(v) / 10000).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function gris(v) {
  if (!v && v !== 0) return '-'
  let n
  if (typeof v === 'string') n = parseFloat(v.replace(',', '.'))
  else n = Number(v) / 10000
  return `${n.toFixed(2)}%`
}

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
      r.frete_peso ? Number(r.frete_peso)/10000 : '',
      r.gris || '', r.pedagio ? Number(r.pedagio)/10000 : '',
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
        {(busca || origem || destino) && <button className="btn-limpar" onClick={() => { setBusca(''); setOrigem(''); setDestino('') }}>✕ Limpar</button>}
        <span className="cnt">{total.toLocaleString('pt-BR')} registros</span>
      </div>

      <div className="tbl-wrap">
        {load ? <div className="loading">Carregando...</div> : dados.length === 0 ? <div className="empty">Nenhum registro encontrado.</div> : (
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
                  <td className="cel-cep">
                    {r.cep_fim_origem && r.cep_fim_origem !== r.cep_ini_origem
                      ? <>{cep(r.cep_ini_origem)}<span className="cep-sep">→</span>{cep(r.cep_fim_origem)}</>
                      : cep(r.cep_ini_origem)}
                  </td>
                  <td>{r.descricao_destino}</td>
                  <td className="cel-cep">
                    {r.cep_fim_destino && r.cep_fim_destino !== r.cep_ini_destino
                      ? <>{cep(r.cep_ini_destino)}<span className="cep-sep">→</span>{cep(r.cep_fim_destino)}</>
                      : cep(r.cep_ini_destino)}
                  </td>
                  <td className="cel-valor">{moeda(r.frete_peso)}</td>
                  <td className="cel-gris">{gris(r.gris)}</td>
                  <td className="cel-ped">{moeda(r.pedagio)}</td>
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
                <div><span>CEP Origem</span><strong>{cep(det.cep_ini_origem)} → {cep(det.cep_fim_origem)}</strong></div>
                <div><span>CEP Destino</span><strong>{cep(det.cep_ini_destino)} → {cep(det.cep_fim_destino)}</strong></div>
                <div><span>Frete Peso</span><strong>{moeda(det.frete_peso)}</strong></div>
                <div><span>GRIS</span><strong>{gris(det.gris)}</strong></div>
                <div><span>Pedágio</span><strong>{moeda(det.pedagio)}</strong></div>
                <div><span>Tipo Transporte</span><strong>{getTipo(det.tipo_transporte)}</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
