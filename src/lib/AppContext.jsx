import { createContext, useContext, useState, useEffect } from 'react'

const AuthCtx = createContext(null)
const ThemeCtx = createContext(null)

const USUARIOS = [
  { id: 1, email: 'admin@dv3.com.br',        senha: 'admin123',    nome: 'Administrador DV3',   perfil: 'Administrador' },
  { id: 2, email: 'comercial@dv3.com.br',     senha: 'comercial123', nome: 'Equipe Comercial',   perfil: 'Comercial' },
  { id: 3, email: 'operacional@dv3.com.br',   senha: 'op123',       nome: 'Equipe Operacional',  perfil: 'Operacional' },
  { id: 4, email: 'visualizador@dv3.com.br',  senha: 'vis123',      nome: 'Visualizador',        perfil: 'Visualizador' },
]

export function AppProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dv3_user')) } catch { return null }
  })
  const [tema, setTema] = useState(() => localStorage.getItem('dv3_tema') || 'escuro')

  useEffect(() => {
    if (usuario) localStorage.setItem('dv3_user', JSON.stringify(usuario))
    else localStorage.removeItem('dv3_user')
  }, [usuario])

  useEffect(() => {
    localStorage.setItem('dv3_tema', tema)
    document.documentElement.setAttribute('data-tema', tema)
  }, [tema])

  function login(email, senha) {
    const u = USUARIOS.find(u => u.email === email && u.senha === senha)
    if (u) { setUsuario(u); return { ok: true } }
    return { ok: false, erro: 'E-mail ou senha incorretos.' }
  }

  function logout() { setUsuario(null) }
  function toggleTema() { setTema(t => t === 'escuro' ? 'claro' : 'escuro') }

  return (
    <AuthCtx.Provider value={{ usuario, login, logout, isAdmin: usuario?.perfil === 'Administrador' }}>
      <ThemeCtx.Provider value={{ tema, toggleTema }}>
        {children}
      </ThemeCtx.Provider>
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
export const useTheme = () => useContext(ThemeCtx)
