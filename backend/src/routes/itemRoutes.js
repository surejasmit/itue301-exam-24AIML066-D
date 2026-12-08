const express = require('express');
const itemController = require('../controllers/itemController');
const { validateBody, validateIdParam } = require('../middleware/validateMiddleware');
const { validateCreateItem, validateUpdateItem } = require('../validators/itemValidator');

const router = express.Router();

router.get('/', itemController.getItems);
router.get('/:id', validateIdParam('id'), itemController.getItemById);
router.post('/', validateBody(validateCreateItem), itemController.createItem);
router.put('/:id', validateIdParam('id'), validateBody(validateUpdateItem), itemController.updateItem);
router.delete('/:id', validateIdParam('id'), itemController.deleteItem);

module.exports = router;
