const itemRepository = require('../repositories/itemRepository');
const ApiError = require('../utils/ApiError');

async function getAllItems(filters = {}) {
  return itemRepository.findAll({
    search: typeof filters.search === 'string' ? filters.search.trim() : '',
    category: typeof filters.category === 'string' ? filters.category.trim() : '',
    status: typeof filters.status === 'string' ? filters.status.trim() : '',
  });
}

async function getItemById(id) {
  const item = await itemRepository.findById(id);
  if (!item) {
    throw new ApiError(404, `Item with id ${id} was not found.`);
  }
  return item;
}

async function createItem(payload) {
  return itemRepository.create(payload);
}

async function updateItem(id, payload) {
  const existing = await itemRepository.findById(id);
  if (!existing) {
    throw new ApiError(404, `Item with id ${id} was not found.`);
  }

  const mergedPayload = {
    title: payload.title !== undefined ? payload.title : existing.title,
    description: payload.description !== undefined ? payload.description : existing.description,
    category: payload.category !== undefined ? payload.category : existing.category,
    status: payload.status !== undefined ? payload.status : existing.status,
  };

  return itemRepository.updateById(id, mergedPayload);
}

async function deleteItem(id) {
  const deleted = await itemRepository.deleteById(id);
  if (!deleted) {
    throw new ApiError(404, `Item with id ${id} was not found.`);
  }
  return deleted;
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};
