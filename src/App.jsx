import { useState } from 'react'
import { AppProvider, useAuth, useTheme } from './lib/AppContext'
import Login from './pages/Login'
import TabelaFrete from './pages/TabelaFrete'
import Solicitacoes from './pages/Solicitacoes'
import NovaSolicitacao from './pages/NovaSolicitacao'
import ImportarTabela from './pages/ImportarTabela'
import CnpjsMeli from './pages/CnpjsMeli'

function Portal() {
  const { usuario, logout, isAdmin } = useAuth()
  const { tema, toggleTema } = useTheme()
  const [pag, setPag] = useState('tabela')

  if (!usuario) return <Login />

  const tela = () => {
    switch (pag) {
      case 'tabela':      return <TabelaFrete />
      case 'cnpjs':       return <CnpjsMeli />
      case 'solic':       return <Solicitacoes setPagina={setPag} />
      case 'nova':        return <NovaSolicitacao setPagina={setPag} />
      case 'importar':    return isAdmin ? <ImportarTabela /> : <TabelaFrete />
      default:            return <TabelaFrete />
    }
  }

  return (
    <div className="app">
      <aside className="side">
        <div className="side-top">
          <div className="logo">
            <span className="logo-badge">DV3</span>
            <div>
              <div className="logo-name">Portal Frete</div>
              <div className="logo-sub">DV3 Soluções Logísticas</div>
            </div>
          </div>
        </div>

        <nav className="nav">
          <button className={`nav-btn ${pag==='tabela' ? 'ativo' : ''}`} onClick={() => setPag('tabela')}>
            <span className="nav-ico">📋</span> Tabela de Frete
          </button>
          <button className={`nav-btn ${pag==='cnpjs' ? 'ativo' : ''}`} onClick={() => setPag('cnpjs')}>
            <span className="nav-ico">🏢</span> CNPJs MELI
          </button>
          <button className={`nav-btn ${pag==='solic' ? 'ativo' : ''}`} onClick={() => setPag('solic')}>
            <span className="nav-ico">📄</span> Solicitações
          </button>
          <button className={`nav-btn destaque ${pag==='nova' ? 'ativo' : ''}`} onClick={() => setPag('nova')}>
            <span className="nav-ico">＋</span> Nova Solicitação
          </button>
          {isAdmin && (
            <button className={`nav-btn ${pag==='importar' ? 'ativo' : ''}`} onClick={() => setPag('importar')}>
              <span className="nav-ico">📥</span> Importar / Exportar
            </button>
          )}
        </nav>

        <div className="side-bot">
          <div className="perfil-nome">{usuario.nome}</div>
          <div className="perfil-tag">{usuario.perfil}</div>
          <div className="side-btns">
            <button className="btn-tema" onClick={toggleTema} title={`Tema ${tema === 'escuro' ? 'claro' : 'escuro'}`}>
              {tema === 'escuro' ? '☀️' : '🌙'}
            </button>
            <button className="btn-sair" onClick={logout}>↩ Sair</button>
          </div>
        </div>
      </aside>

      <main className="main">
        {tela()}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Portal />
    </AppProvider>
  )
}
