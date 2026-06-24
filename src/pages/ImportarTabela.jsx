import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ImportarTabela() {
  const [prog, setProg] = useState(0)
  const [msg, setMsg] = useState('')
  const [rodando, setRodando] = useState(false)

  async function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setMsg(`Arquivo selecionado: ${file.name}`)
  }

  async function exportarTudo() {
    setMsg('Exportando...')
    const { data } = await supabase.from('tabela_frete').select('*').order('descricao_percurso')
    if (!data) { setMsg('Erro ao exportar.'); return }
    const cab = ['Percurso','Origem','CEP Ini Origem','CEP Fim Origem','Destino','CEP Ini Destino','CEP Fim Destino','Frete Peso','GRIS','Pedágio','Tipo Transporte']
    const linhas = [cab, ...data.map(r => [
      r.descricao_percurso, r.descricao_origem, r.cep_ini_origem, r.cep_fim_origem,
      r.descricao_destino, r.cep_ini_destino, r.cep_fim_destino,
      r.frete_peso ? Number(r.frete_peso)/10000 : '',
      r.gris || '', r.pedagio ? Number(r.pedagio)/10000 : '',
      r.tipo_transporte || ''
    ])]
    const csv = linhas.map(l => l.map(v => `"${String(v||'').replace(/"/g,'""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `tabela_frete_backup_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    setMsg('Exportação concluída!')
  }

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Importar / Exportar</h1>
          <div className="ph-sub">Somente Administradores</div>
        </div>
      </div>

      <div className="form-card" style={{ marginBottom: 16 }}>
        <div className="sec-title">📤 Exportar Tabela</div>
        <p style={{ color: 'var(--txt2)', marginBottom: 16, fontSize: 13 }}>
          Exporta todos os registros atuais da tabela de frete em formato CSV.
        </p>
        <button className="btn-pri" onClick={exportarTudo}>📊 Exportar CSV completo</button>
      </div>

      <div className="form-card">
        <div className="sec-title">📥 Importar Nova Tabela</div>
        <p style={{ color: 'var(--txt2)', marginBottom: 16, fontSize: 13 }}>
          Para importar uma nova tabela, use o script <strong>carga_nova_tabela.py</strong> disponível na pasta do projeto.
          Ele limpa os dados atuais e insere os novos registros do arquivo Excel.
        </p>
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: 16, fontFamily: 'monospace', fontSize: 12, color: 'var(--txt2)' }}>
          py carga_nova_tabela.py
        </div>
        {msg && <div style={{ marginTop: 12, color: 'var(--txt2)', fontSize: 13 }}>{msg}</div>}
      </div>
    </div>
  )
}
