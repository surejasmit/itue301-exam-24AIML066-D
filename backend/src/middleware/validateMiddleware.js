const ApiError = require('../utils/ApiError');

/**
 * Validate request body using a validator function returning { errors, value }.
 */
function validateBody(validatorFn) {
  return (req, _res, next) => {
    const { errors, value } = validatorFn(req.body);
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed.', errors));
    }
    req.validatedBody = value;
    return next();
  };
}

/**
 * Validate positive integer route parameters such as :id.
 */
function validateIdParam(paramName = 'id') {
  return (req, _res, next) => {
    const rawValue = req.params[paramName];
    const parsedId = Number(rawValue);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return next(new ApiError(400, `Invalid "${paramName}" parameter. Must be a positive integer.`));
    }

    req.params[paramName] = parsedId;
    return next();
  };
}

module.exports = {
  validateBody,
  validateIdParam,
};
