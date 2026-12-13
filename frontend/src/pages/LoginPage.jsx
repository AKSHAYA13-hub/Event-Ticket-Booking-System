import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/AuthContext'

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
]

export default function LoginPage() {
  const { login } = useAuth()
  return (
    <AuthForm title="Log in" button="Log in" fields={FIELDS}
      onSubmit={({ email, password }) => login(email, password)}
      footer={{ text: 'New to Showgate?', to: '/register', link: 'Create an account' }} />
  )
}
