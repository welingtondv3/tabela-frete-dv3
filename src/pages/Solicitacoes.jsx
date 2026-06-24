import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AppContext'

export default function Solicitacoes({ setPagina }) {
  const { usuario } = useAuth()
  const [lista, setLista] = useState([])
  const [load, setLoad] = useState(true)

  useEffect(() => { carregar() }, [])

  async function carregar() {
    setLoad(true)
    const { data } = await supabase.from('solicitacoes_rota').select('*').order('created_at', { ascending: false })
    setLista(data || [])
    setLoad(false)
  }

  function badge(s) {
    if (s === 'aprovado') return <span className="badge badge-a">Aprovado</span>
    if (s === 'rejeitado') return <span className="badge badge-r">Rejeitado</span>
    return <span className="badge badge-p">Pendente</span>
  }

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Solicitações de Rota</h1>
          <div className="ph-sub">{lista.length} solicitações</div>
        </div>
        <button className="btn-pri" onClick={() => setPagina('nova')}>+ Nova Solicitação</button>
      </div>

      <div className="tbl-wrap">
        {load ? <div className="loading">Carregando...</div> : lista.length === 0 ? (
          <div className="empty">Nenhuma solicitação ainda.</div>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Rota</th>
                <th>Solicitante</th>
                <th>Tipo Veículo</th>
                <th>Frete</th>
                <th>Pedágio</th>
                <th>Status</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {lista.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.nome_rota}</strong></td>
                  <td>{r.solicitante}</td>
                  <td>{r.tipo_veiculo}</td>
                  <td className="cel-valor">{r.valor_frete ? Number(r.valor_frete).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</td>
                  <td className="cel-ped">{r.valor_pedagio ? Number(r.valor_pedagio).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</td>
                  <td>{badge(r.status)}</td>
                  <td style={{ color: 'var(--txt3)', fontSize: 12 }}>{new Date(r.created_at).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
