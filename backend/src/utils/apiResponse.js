export const successResponse = (res, data, message, status = 200) =>
  res.status(status).json({ success: true, message, data });

export const paginatedResponse = (res, data, page, limit, total, message) =>
  res.json({
    success: true, message, data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });

export const errorResponse = (res, status, message) =>
  res.status(status).json({ success: false, message });
