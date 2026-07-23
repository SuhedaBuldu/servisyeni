import { useMutation } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const navigate = useNavigate()
  const { isAuthenticated, login } = useAuth()
  const mutation = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      login(credentials.email, credentials.password),
    onSuccess: () => navigate('/', { replace: true }),
  })

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="login-page">
      <form
        className="login-card"
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          mutation.mutate({
            email: String(form.get('email') || ''),
            password: String(form.get('password') || ''),
          })
        }}
      >
        <div>
          <span className="brand-mark">SR</span>
          <h1>Servis Rota</h1>
          <p>Admin ve sofor operasyon paneli</p>
        </div>

        <label>
          E-posta
          <input name="email" type="email" defaultValue="admin@example.com" required />
        </label>
        <label>
          Sifre
          <input name="password" type="password" defaultValue="admin123" required />
        </label>
        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Giris yapiliyor' : 'Giris Yap'}
        </button>
        {mutation.error ? <p className="error-text">{mutation.error.message}</p> : null}
      </form>
    </main>
  )
}
