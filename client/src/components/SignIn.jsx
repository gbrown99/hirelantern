import api from '../api';
import { useSession } from '../session';
import Form from './Form';
import Modal from './Modal';

export default function SignIn({ onClose, onCreateAccount }) {
  const { demo, setUser } = useSession();

  async function signIn(fields) {
    setUser(await api.post('/accounts/login', Object.fromEntries(fields)));
    onClose();
  }

  return (
    <Modal title="Sign In" onClose={onClose}>
      {demo && (
        <p className="mb-4 text-black">
          The demo account is filled in for you. Just press Sign In.
        </p>
      )}
      <Form onSubmit={signIn} submitLabel="Sign In">
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            defaultValue={demo?.username}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            defaultValue={demo?.password}
            required
          />
        </div>
      </Form>
      {!demo && (
        <p className="mt-4 text-center">
          New here?{' '}
          <button type="button" className="font-bold underline" onClick={onCreateAccount}>
            Create an account
          </button>
        </p>
      )}
    </Modal>
  );
}
