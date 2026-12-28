import api from '../api';
import checkPasswordsMatch from '../utils/passwords';
import Form from './Form';
import Modal from './Modal';
import PasswordFields from './PasswordFields';
import PhotoField from './PhotoField';

export default function EditProfile({ username, photo, onClose, onSaved }) {
  async function save(fields) {
    checkPasswordsMatch(fields, 'newPassword');
    onSaved(await api.put('/accounts/me', fields));
  }

  return (
    <Modal title="Edit Profile" onClose={onClose}>
      <Form onSubmit={save} submitLabel="Save Changes">
        <PhotoField label="Photo" currentPhoto={photo} />
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            defaultValue={username}
            minLength={3}
            maxLength={30}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="email">New email</label>
          <input id="email" name="email" type="email" autoComplete="email" />
          <small>Leave this and the new password blank to keep the ones you have.</small>
        </div>
        <PasswordFields name="newPassword" label="New password" />
        <div className="field">
          <label htmlFor="currentPassword">Current password</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
          <small>Needed for any change</small>
        </div>
      </Form>
    </Modal>
  );
}
