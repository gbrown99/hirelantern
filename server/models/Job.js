const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'A title is required'],
    trim: true,
    minlength: [3, 'The title needs at least 3 characters'],
    maxlength: [100, 'The title is too long'],
  },
  company: {
    type: String,
    required: [true, 'A company is required'],
    trim: true,
    minlength: [2, 'The company needs at least 2 characters'],
    maxlength: [100, 'The company is too long'],
  },
  jobType: {
    type: String,
    required: [true, 'A job type is required'],
    enum: {
      values: ['full-time', 'part-time', 'contract', 'internship'],
      message: 'Choose a job type from the list',
    },
  },
  industry: {
    type: String,
    required: [true, 'An industry is required'],
    trim: true,
    maxlength: [60, 'The industry is too long'],
  },
  salary: {
    type: Number,
    cast: 'The salary has to be a number',
    required: [true, 'A salary is required'],
    min: [1, 'The salary has to be above zero'],
    max: [10000000, 'That salary is too high'],
  },
  location: {
    type: String,
    required: [true, 'A location is required'],
    trim: true,
    maxlength: [100, 'The location is too long'],
  },
  description: {
    type: String,
    required: [true, 'A description is required'],
    trim: true,
    minlength: [10, 'The description needs at least 10 characters'],
    maxlength: [5000, 'The description is too long'],
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  // Turned off listings stay with their owner but leave the job board.
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Job', jobSchema);
