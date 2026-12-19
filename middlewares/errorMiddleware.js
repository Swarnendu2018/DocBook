const logger = require("../config/logger");

const errorHandler = (err, req, res, next) => {
  logger.error(err.message, {
    stack: err.stack,
  });

  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal server error",
  });
};

module.exports = errorHandler;
