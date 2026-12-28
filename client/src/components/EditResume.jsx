import api from '../api';
import Form from './Form';
import Modal from './Modal';

export default function EditResume({ resumeText, onClose, onSaved }) {
  async function save(fields) {
    const saved = await api.put('/accounts/me/resume', { resumeText: fields.get('resumeText') });
    onSaved(saved.resumeText);
  }

  return (
    <Modal title={resumeText ? 'Edit Resume' : 'Add Resume'} onClose={onClose}>
      <Form onSubmit={save} submitLabel="Save">
        <div className="field">
          <label htmlFor="resumeText">Everyone who opens your profile can read this</label>
          <textarea
            id="resumeText"
            name="resumeText"
            rows={14}
            maxLength={20000}
            defaultValue={resumeText}
          />
        </div>
      </Form>
    </Modal>
  );
}
