function isAiModelUnavailable(error) {
  const seen = new Set();
  let currentError = error;

  while (currentError && !seen.has(currentError)) {
    seen.add(currentError);

    const statusCode = currentError.statusCode || currentError.response?.status;
    const details = [
      currentError.message,
      currentError.response?.data?.detail,
      currentError.response?.data?.title,
      currentError.response?.data?.error?.message,
    ]
      .filter(Boolean)
      .join(" ");

    if (
      statusCode === 410 ||
      /model.{0,80}(?:expired|retired|end of life|no longer available|not found)|(?:expired|retired|end of life|no longer available).{0,80}model/i.test(
        details,
      )
    ) {
      return true;
    }

    currentError = currentError.cause;
  }

  return false;
}

module.exports = { isAiModelUnavailable };
