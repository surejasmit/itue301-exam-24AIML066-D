const itemService = require('../services/itemService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseFormatter');

const getItems = asyncHandler(async (req, res) => {
  const items = await itemService.getAllItems(req.query);
  sendSuccess(res, 200, 'Items fetched successfully.', items, { count: items.length });
});

const getItemById = asyncHandler(async (req, res) => {
  const item = await itemService.getItemById(req.params.id);
  sendSuccess(res, 200, 'Item fetched successfully.', item);
});

const createItem = asyncHandler(async (req, res) => {
  const created = await itemService.createItem(req.validatedBody);
  sendSuccess(res, 201, 'Item created successfully.', created);
});

const updateItem = asyncHandler(async (req, res) => {
  const updated = await itemService.updateItem(req.params.id, req.validatedBody);
  sendSuccess(res, 200, 'Item updated successfully.', updated);
});

const deleteItem = asyncHandler(async (req, res) => {
  const deleted = await itemService.deleteItem(req.params.id);
  sendSuccess(res, 200, 'Item deleted successfully.', deleted);
});

module.exports = {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};
