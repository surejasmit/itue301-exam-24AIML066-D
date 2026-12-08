const ALLOWED_STATUSES = ['active', 'pending', 'archived'];

/**
 * Validate and normalize payload for creating or updating a generic item.
 */
function validateItemPayload(payload = {}, { isUpdate = false } = {}) {
  const errors = [];
  const value = {};

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      errors: ['Request body must be a JSON object.'],
      value: null,
    };
  }

  // Title validation (required on create, optional on partial/full update unless provided)
  if (!isUpdate || payload.title !== undefined) {
    if (typeof payload.title !== 'string' || !payload.title.trim()) {
      errors.push('Title is required and must be a non-empty string.');
    } else if (payload.title.trim().length > 150) {
      errors.push('Title must be 150 characters or fewer.');
    } else {
      value.title = payload.title.trim();
    }
  }

  // Description validation
  if (payload.description !== undefined) {
    if (typeof payload.description !== 'string') {
      errors.push('Description must be a string.');
    } else if (payload.description.length > 2000) {
      errors.push('Description must be 2000 characters or fewer.');
    } else {
      value.description = payload.description.trim();
    }
  } else if (!isUpdate) {
    value.description = '';
  }

  // Category validation
  if (payload.category !== undefined) {
    if (typeof payload.category !== 'string' || !payload.category.trim()) {
      errors.push('Category must be a non-empty string.');
    } else if (payload.category.trim().length > 80) {
      errors.push('Category must be 80 characters or fewer.');
    } else {
      value.category = payload.category.trim();
    }
  } else if (!isUpdate) {
    value.category = 'General';
  }

  // Status validation
  if (payload.status !== undefined) {
    if (typeof payload.status !== 'string') {
      errors.push('Status must be a string.');
    } else {
      const normalizedStatus = payload.status.trim().toLowerCase();
      if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
        errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
      } else {
        value.status = normalizedStatus;
      }
    }
  } else if (!isUpdate) {
    value.status = 'active';
  }

  if (isUpdate && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push('Provide at least one updatable field: title, description, category, or status.');
  }

  return { errors, value };
}

function validateCreateItem(payload) {
  return validateItemPayload(payload, { isUpdate: false });
}

function validateUpdateItem(payload) {
  return validateItemPayload(payload, { isUpdate: true });
}

module.exports = {
  ALLOWED_STATUSES,
  validateCreateItem,
  validateUpdateItem,
};
