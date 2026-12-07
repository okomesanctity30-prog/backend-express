// logger.js

function requestLogger(req, res, next) {
  const { method, url } = req;
  const start = Date.now();
  const timestamp = new Date().toISOString();

  console.log(`[${method}] ${url}] ${timestamp}] - Request started`);

  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `[${method}] ${new Date().toISOString()} - Completed with status ${req.statusCode} in ${duration}ms`,
    );
  });

  res.on("error", (error) => {
    console.error(
      `[${method}] ${url} ${new Date().toISOString()} - ERROR ${error.message}`,
    );
  });

  next();
}
export default requestLogger;
