const crypto = require('crypto');
const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema({
  // A short number people can quote, such as TKT-7FDAD2B1.
  ticketId: {
    type: String,
    unique: true,
    default: () => `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: {
    type: String,
    required: [true, 'A title is required'],
    trim: true,
    maxlength: [200, 'The title is too long'],
  },
  description: {
    type: String,
    default: '',
    trim: true,
    maxlength: [5000, 'The description is too long'],
  },
  resolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
