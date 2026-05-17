const express = require('express');
const router = express.Router();
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(upload.array('attachments', 3), createTask);

router.route('/:id')
  .get(getTask)
  .put(upload.array('attachments', 3), updateTask)
  .delete(deleteTask);

module.exports = router;
