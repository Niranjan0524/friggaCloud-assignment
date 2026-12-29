export async function requestItems(path = "", method = "GET", data) {
  let response;
  let result;
  try {
    response = await fetch("/api/items" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    result = await response.json();
  } catch {
    // A lost response doesn't prove a write failed. Avoid duplicate deliveries.
    throw new Error(
      "No confirmation from the server. Refresh inventory before retrying.",
    );
  }
  if (!response.ok)
    throw new Error(result.error || "Unable to complete the request.");
  return result;
}
