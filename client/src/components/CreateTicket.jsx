import { useState } from 'react';

import api from '../api';
import Form from './Form';
import Modal from './Modal';

// Sends a message to the admins. `subject` is filled in when reporting a job or a person.
export default function CreateTicket({ onClose, subject = '' }) {
  const [ticketId, setTicketId] = useState(null);

  async function send(fields) {
    const ticket = await api.post('/tickets', Object.fromEntries(fields));
    setTicketId(ticket.ticketId);
  }

  return (
    <Modal title={subject ? 'Report a Problem' : 'Contact Support'} onClose={onClose}>
      {ticketId ? (
        <p role="status">
          Thanks, we got it. Your ticket number is <strong>{ticketId}</strong>.
        </p>
      ) : (
        <Form onSubmit={send} submitLabel="Send">
          <div className="field">
            <label htmlFor="ticket-title">What is it about?</label>
            <input id="ticket-title" name="title" defaultValue={subject} maxLength={200} required />
          </div>
          <div className="field">
            <label htmlFor="ticket-description">What happened?</label>
            <textarea id="ticket-description" name="description" rows={5} maxLength={5000} />
          </div>
        </Form>
      )}
    </Modal>
  );
}
