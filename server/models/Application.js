const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  jobRole: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  location: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  applicationDate: {
    type: Date,
    required: true,
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Remote'],
    default: 'Full-time',
  },
  status: {
    type: String,
    enum: ['Applied', 'Interviews', 'Selected', 'Rejected'],
    default: 'Applied',
  },
  interviewDate: {
    type: Date,
    default: null,
  },
  jobLink: {
    type: String,
    trim: true,
    maxlength: 2048,
    default: '',
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
