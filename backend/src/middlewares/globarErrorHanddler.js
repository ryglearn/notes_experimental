const PrettyError = require('pretty-error');
const pe = new PrettyError();
const globalErrHandling = (err, req, res, next) => {
  console.log(pe.render(err));

  const errorStatus = err.status || 500;
  const errorMessage = err.message || "internal server error";

  return res.status(errorStatus).json({
    success: false,
    status: errorStatus,
    message: errorMessage,
    stack:  err.stack//process.env.NODE_ENV === "development" ? err.stack : {},
  });
};

module.exports = globalErrHandling;
