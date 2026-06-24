import { useState } from 'react'
import { useAuth, useTheme } from '../lib/AppContext'

export default function Login() {
  const { login } = useAuth()
  const { tema, toggleTema } = useTheme()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [load, setLoad] = useState(false)

  function handle(e) {
    e.preventDefault()
    setErro('')
    setLoad(true)
    setTimeout(() => {
      const r = login(email, senha)
      if (!r.ok) setErro(r.erro)
      setLoad(false)
    }, 300)
  }

  return (
    <div className="login-wrap">
      {/* Toggle tema no canto */}
      <button
        className="btn-tema"
        onClick={toggleTema}
        style={{ position: 'fixed', top: 16, right: 16 }}
        title={`Mudar para tema ${tema === 'escuro' ? 'claro' : 'escuro'}`}
      >
        {tema === 'escuro' ? '☀️ Claro' : '🌙 Escuro'}
      </button>

      <div className="login-card">
        <div className="login-top">
          <span className="logo-badge" style={{ fontSize: 16, padding: '6px 14px' }}>DV3</span>
          <h1>Portal Frete</h1>
          <p>DV3 Soluções Logísticas</p>
        </div>

        <form className="form" onSubmit={handle}>
          <div className="fg">
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com.br" required autoFocus />
          </div>
          <div className="fg">
            <label>Senha</label>
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)}
              placeholder="••••••••" required />
          </div>
          {erro && <div className="login-err">{erro}</div>}
          <button type="submit" className="btn-pri" disabled={load}>
            {load ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-foot">Portal interno — acesso restrito</div>
      </div>
    </div>
  )
}
