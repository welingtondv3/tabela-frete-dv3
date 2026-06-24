import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AppContext'

const VEICULOS = ['VUC','MÉDIO','TOCO','TRUCK','CARRETA','CARRETA LS','BITREM']

export default function NovaSolicitacao({ setPagina }) {
  const { usuario } = useAuth()
  const [form, setForm] = useState({
    nome_rota: '', tipo_veiculo: '', solicitante: usuario?.nome || '',
    cnpj_origem: '', cep_origem: '', cnpj_destino: '', cep_destino: '',
    valor_frete: '', valor_pedagio: '', observacao: ''
  })
  const [salvando, setSalvando] = useState(false)
  const [ok, setOk] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function salvar(e) {
    e.preventDefault()
    setSalvando(true)
    const { error } = await supabase.from('solicitacoes_rota').insert([{
      ...form,
      valor_frete: form.valor_frete ? parseFloat(form.valor_frete.replace(',', '.')) : null,
      valor_pedagio: form.valor_pedagio ? parseFloat(form.valor_pedagio.replace(',', '.')) : null,
      status: 'pendente',
      perfil_solicitante: usuario?.perfil
    }])
    setSalvando(false)
    if (!error) setOk(true)
  }

  if (ok) return (
    <div className="page">
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h2 style={{ marginBottom: 8 }}>Solicitação enviada!</h2>
        <p style={{ color: 'var(--txt2)', marginBottom: 24 }}>A equipe operacional irá analisar sua solicitação.</p>
        <button className="btn-pri" onClick={() => setPagina('solicitacoes')}>Ver Solicitações</button>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Nova Solicitação de Rota</h1>
          <div className="ph-sub">Preencha os dados para o Comercial cadastrar no TMS</div>
        </div>
      </div>

      <form onSubmit={salvar}>
        <div className="form-card">
          <div className="row2">
            <div className="fg">
              <label>Nome da Rota *</label>
              <input placeholder="Ex: GUARULHOS X CAMPINAS" value={form.nome_rota} onChange={e => set('nome_rota', e.target.value)} required />
            </div>
            <div className="fg">
              <label>Tipo de Veículo *</label>
              <select value={form.tipo_veiculo} onChange={e => set('tipo_veiculo', e.target.value)} required>
                <option value="">Selecione...</option>
                {VEICULOS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="fg">
            <label>Solicitante</label>
            <input value={form.solicitante} onChange={e => set('solicitante', e.target.value)} />
          </div>
        </div>

        <div className="form-card">
          <div className="sec-title">📍 Origem</div>
          <div className="row2">
            <div className="fg">
              <label>CNPJ Origem</label>
              <input placeholder="00.000.000/0000-00" value={form.cnpj_origem} onChange={e => set('cnpj_origem', e.target.value)} />
            </div>
            <div className="fg">
              <label>CEP Origem</label>
              <input placeholder="00000-000" value={form.cep_origem} onChange={e => set('cep_origem', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="form-card">
          <div className="sec-title">🎯 Destino</div>
          <div className="row2">
            <div className="fg">
              <label>CNPJ Destino</label>
              <input placeholder="00.000.000/0000-00" value={form.cnpj_destino} onChange={e => set('cnpj_destino', e.target.value)} />
            </div>
            <div className="fg">
              <label>CEP Destino</label>
              <input placeholder="00000-000" value={form.cep_destino} onChange={e => set('cep_destino', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="form-card">
          <div className="sec-title">💰 Valores</div>
          <div className="row2">
            <div className="fg">
              <label>Valor do Frete (R$)</label>
              <input placeholder="0,00" value={form.valor_frete} onChange={e => set('valor_frete', e.target.value)} />
            </div>
            <div className="fg">
              <label>Valor do Pedágio (R$)</label>
              <input placeholder="0,00" value={form.valor_pedagio} onChange={e => set('valor_pedagio', e.target.value)} />
            </div>
          </div>
          <div className="fg">
            <label>Observação</label>
            <textarea placeholder="Informações adicionais..." value={form.observacao} onChange={e => set('observacao', e.target.value)} />
          </div>
        </div>

        <div className="form-acts">
          <button type="button" className="btn-sec" onClick={() => setPagina('solicitacoes')}>Cancelar</button>
          <button type="submit" className="btn-pri" disabled={salvando}>{salvando ? 'Enviando...' : 'Enviar Solicitação'}</button>
        </div>
      </form>
    </div>
  )
}
