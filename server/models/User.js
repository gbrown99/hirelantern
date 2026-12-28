const mongoose = require('mongoose');

// Compares names without looking at capitals, so "Sam" and "sam" are the same account.
const IGNORE_CASE = { locale: 'en', strength: 2 };

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'A username is required'],
    trim: true,
    match: [
      /^[\w.-]{3,30}$/,
      'Usernames are 3 to 30 letters, numbers, dots, dashes or underscores',
    ],
  },
  email: {
    type: String,
    required: [true, 'An email address is required'],
    trim: true,
    lowercase: true,
    maxlength: [254, 'That email address is too long'],
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    unique: true,
  },
  // Left out of every query unless it's asked for by name.
  password: { type: String, required: true, select: false },
  // Goes up when the password changes, which ends the sessions from before.
  sessionVersion: { type: Number, default: 0 },
  resumeText: { type: String, default: '', maxlength: [20000, 'That resume is too long'] },
  profilePhoto: { data: Buffer, contentType: String },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  isAdmin: { type: Boolean, default: false },
  isDisabled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

userSchema.index({ username: 1 }, { unique: true, collation: IGNORE_CASE });

userSchema.statics.findByUsername = function findByUsername(username) {
  return this.findOne({ username: String(username) }).collation(IGNORE_CASE);
};

// What the site needs to know about the person using it.
userSchema.methods.toPublic = function toPublic() {
  return { id: this.id, username: this.username, isAdmin: this.isAdmin };
};

module.exports = mongoose.model('User', userSchema);
