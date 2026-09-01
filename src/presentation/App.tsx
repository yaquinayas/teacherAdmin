import { AppRouter } from './routing/AppRouter'
import { AuthProvider } from './auth/AuthContext'

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}
