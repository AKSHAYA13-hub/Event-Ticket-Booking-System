import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/AuthContext'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
]

const checkPassword = ({ password }) => (password.length < 8 ? 'Password needs at least 8 characters.' : '')

export default function RegisterPage() {
  const { register } = useAuth()
  return (
    <AuthForm title="Create your account" button="Create account" fields={FIELDS}
      validate={checkPassword} onSubmit={register}
      footer={{ text: 'Already registered?', to: '/login', link: 'Log in' }} />
  )
}
