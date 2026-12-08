/**
 * Global request logging middleware.
 * Records start time and logs "[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]" once the response finishes.
 */
const requestLogger = (req, res, next) => {
  // Capture request arrival timestamp in milliseconds
  const startTime = Date.now();

  // Wait until Express finishes sending the response so statusCode is final
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTime} ms]`);
  });

  // Pass control to the next middleware or route handler
  next();
};

module.exports = requestLogger;
