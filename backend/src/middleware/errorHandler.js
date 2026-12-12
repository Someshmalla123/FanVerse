export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in the request body" });
  }
  if (err.code === "23505") {
    return res.status(409).json({ message: "Resource already exists" });
  }
  if (err.code === "23503") {
    return res.status(400).json({ message: "Referenced resource does not exist" });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
