import api from '../api';
import { useSession } from '../session';
import checkPasswordsMatch from '../utils/passwords';
import Form from './Form';
import Modal from './Modal';
import PasswordFields from './PasswordFields';
import PhotoField from './PhotoField';

export default function CreateAccount({ onClose }) {
  const { setUser } = useSession();

  async function createAccount(fields) {
    checkPasswordsMatch(fields, 'password');
    setUser(await api.post('/accounts', fields));
    onClose();
  }

  return (
    <Modal title="Create Account" onClose={onClose}>
      <Form onSubmit={createAccount} submitLabel="Create Account">
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            minLength={3}
            maxLength={30}
            required
          />
          <small>Letters, numbers, dots, dashes and underscores. Everyone can see it.</small>
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <small>Only shown to people whose jobs you apply to</small>
        </div>
        <PasswordFields name="password" label="Password" required />
        <PhotoField label="Profile photo (optional)" />
      </Form>
    </Modal>
  );
}
