/**
 * Validate and sanitize pagination parameters
 * @param {*} page - Page number
 * @param {*} limit - Items per page
 * @param {number} maxLimit - Maximum allowed limit
 * @returns {Object} - Validated page and limit
 */
function validatePaginationParams(page, limit, maxLimit = 50) {
  let validPage = parseInt(page) || 1;
  let validLimit = parseInt(limit) || 20;

  // Ensure positive values
  if (validPage < 1) validPage = 1;
  if (validLimit < 1) validLimit = 20;

  // Enforce max limit
  if (validLimit > maxLimit) validLimit = maxLimit;

  return { page: validPage, limit: validLimit };
}

/**
 * Paginate an array of items
 * @param {Array} array - Array to paginate
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Object} - Paginated data with metadata
 */
function paginate(array, page, limit) {
  const totalItems = array.length;
  const totalPages = Math.ceil(totalItems / limit);
  const offset = (page - 1) * limit;

  // Get paginated items
  const paginatedItems = array.slice(offset, offset + limit);

  return {
    data: paginatedItems,
    pagination: {
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalItems,
      itemsPerPage: limit,
      hasNext: offset + limit < totalItems,
      hasPrevious: page > 1
    }
  };
}

module.exports = {
  validatePaginationParams,
  paginate
};
