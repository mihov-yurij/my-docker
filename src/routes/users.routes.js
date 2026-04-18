const express = require('express');
const router = express.Router(); 
const validate = require('../middlewares/validateId');
const usersController = require('../controllers/users.controller');

router.get('/stats', usersController.getUserStats);
router.get('/stream', usersController.getAllCursor);
router.get('/', usersController.getAll);
router.post('/', usersController.create);
router.get('/:userId', validate('userId'), usersController.getById);
router.put('/:userId', validate('userId'), usersController.update);
router.delete('/:userId', validate('userId'), usersController.remove);


module.exports = router;

