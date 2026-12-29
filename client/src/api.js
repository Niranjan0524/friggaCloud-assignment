export async function requestItems(path = "", method = "GET", data) {
  const response = await fetch("/api/items" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.error || "Unable to complete the request.");
  return result;
}
