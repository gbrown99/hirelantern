const mongoose = require('mongoose');

const User = require('./User');

const profileCommentSchema = new mongoose.Schema({
  profile: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  text: {
    type: String,
    required: [true, 'Write a comment first'],
    trim: true,
    maxlength: [1000, 'Comments can be up to 1000 characters'],
  },
  rating: {
    type: Number,
    default: null,
    min: [1, 'Ratings go from 1 to 5'],
    max: [5, 'Ratings go from 1 to 5'],
    validate: {
      validator: (value) => value === null || Number.isInteger(value),
      message: 'Ratings are whole numbers',
    },
  },
  createdAt: { type: Date, default: Date.now },
});

// One comment per person on each profile, so nobody can push a rating up by themselves.
profileCommentSchema.index({ profile: 1, author: 1 }, { unique: true });

// Works out someone's average rating again after a comment is added or removed.
profileCommentSchema.statics.updateRating = async function updateRating(profileId) {
  const [result] = await this.aggregate([
    { $match: { profile: profileId, rating: { $ne: null } } },
    { $group: { _id: null, average: { $avg: '$rating' } } },
  ]);
  const rating = Math.round((result?.average ?? 0) * 10) / 10;
  await User.updateOne({ _id: profileId }, { rating });
};

module.exports = mongoose.model('ProfileComment', profileCommentSchema);
