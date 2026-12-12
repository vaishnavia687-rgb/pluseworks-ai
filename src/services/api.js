
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function validateEndpoint(endpoint) {
  if (typeof endpoint !== "string" || !endpoint.trim()) {
    throw new Error("Invalid API endpoint");
  }

  // API endpoints must be relative paths
  if (
    endpoint.startsWith("//") ||
    endpoint.includes("\\") ||
    /^[a-z][a-z0-9+.-]*:/i.test(endpoint)
  ) {
    throw new Error("External API URLs are not allowed");
  }

  // Reject path traversal
  const path = endpoint.split("?")[0].split("#")[0];

  if (
    path.split("/").some(
      (segment) => segment === "." || segment === ".."
    )
  ) {
    throw new Error("API path traversal is not allowed");
  }

  return endpoint.replace(/^\/+/, "");
}

export async function apiRequest(endpoint, options = {}) {
  const safeEndpoint = validateEndpoint(endpoint);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const response = await fetch(`${API_URL}/${safeEndpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...options.headers
    }
  });

  const contentType = response.headers.get("content-type") || "";

  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
}
