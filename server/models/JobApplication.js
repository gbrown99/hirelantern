const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['pending', 'accepted', 'rejected'];

const jobApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
  status: {
    type: String,
    enum: { values: APPLICATION_STATUSES, message: "That isn't a valid status" },
    default: 'pending',
  },
  createdAt: { type: Date, default: Date.now },
});

// One application per person for each job.
jobApplicationSchema.index({ user: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);
