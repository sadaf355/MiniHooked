/**
 * Express Zod validation schema runner middleware.
 */
export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Replace requests properties with validated and parsed coordinates
    req.body = parsed.body || req.body;
    req.query = parsed.query || req.query;
    req.params = parsed.params || req.params;

    next();
  } catch (err) {
    next(err); // Forward Zod Error to globalErrorHandler
  }
};

export default validate;
