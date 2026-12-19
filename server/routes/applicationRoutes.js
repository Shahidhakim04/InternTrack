const express = require('express');
const {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} = require('../controllers/applicationController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.route('/')
  .get(listApplications)
  .post(createApplication);
router.route('/:id')
  .get(getApplication)
  .put(updateApplication)
  .delete(deleteApplication);

module.exports = router;
