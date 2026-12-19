const mongoose = require('mongoose');
const Application = require('../models/Application');

const editableFields = [
  'companyName',
  'jobRole',
  'location',
  'applicationDate',
  'jobType',
  'status',
  'interviewDate',
  'jobLink',
  'notes',
];

function applicationScope(userId, applicationId) {
  return applicationId ? { _id: applicationId, user: userId } : { user: userId };
}

function requestValues(body) {
  return Object.fromEntries(editableFields
    .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
    .map((field) => [field, body[field]]));
}

function invalidId(id) {
  return !mongoose.isValidObjectId(id);
}

async function listApplications(req, res) {
  const filter = applicationScope(req.user.id);
  if (req.query.status && req.query.status !== 'All statuses') {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const search = new RegExp(escaped, 'i');
    filter.$or = [
      { companyName: search },
      { jobRole: search },
      { location: search },
    ];
  }

  const sortBy = req.query.sort === 'oldest'
    ? { applicationDate: 1 }
    : req.query.sort === 'company'
      ? { companyName: 1 }
      : { applicationDate: -1 };
  const applications = await Application.find(filter).sort(sortBy);
  return res.json({ success: true, data: { applications } });
}

async function createApplication(req, res) {
  const application = await Application.create({
    ...requestValues(req.body || {}),
    user: req.user.id,
  });
  return res.status(201).json({ success: true, data: { application } });
}

async function getApplication(req, res) {
  if (invalidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  const application = await Application.findOne(applicationScope(req.user.id, req.params.id));
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  return res.json({ success: true, data: { application } });
}

async function updateApplication(req, res) {
  if (invalidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  const application = await Application.findOneAndUpdate(
    applicationScope(req.user.id, req.params.id),
    { $set: requestValues(req.body || {}) },
    { new: true, runValidators: true },
  );
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  return res.json({ success: true, data: { application } });
}

async function deleteApplication(req, res) {
  if (invalidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  const application = await Application.findOneAndDelete(applicationScope(req.user.id, req.params.id));
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }
  return res.json({ success: true, message: 'Application deleted.' });
}

module.exports = {
  applicationScope,
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
};
