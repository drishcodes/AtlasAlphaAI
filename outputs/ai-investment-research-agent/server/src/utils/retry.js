export async function withRetry(fn, { retries = 2, delayMs = 350, label = "operation" } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (error.noRetry || error.response?.status === 401 || error.response?.status === 403) {
        break;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
  }
  lastError.message = `${label} failed after ${retries + 1} attempts: ${lastError.message}`;
  throw lastError;
}
