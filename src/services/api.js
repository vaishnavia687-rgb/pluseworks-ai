
const API_BASE_URL = new URL(
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
);
let apiBasePath = API_BASE_URL.pathname;

while (apiBasePath.endsWith("/")) {
  apiBasePath = apiBasePath.slice(0, -1);
}

const API_PATH_PREFIX = `${apiBasePath}/`;

function validateEndpoint(endpoint) {
  if (typeof endpoint !== "string" || !endpoint.trim()) {
    throw new Error("Invalid API endpoint");
  }

  let relativeEndpoint = endpoint.trim();

  if (relativeEndpoint.startsWith("//") || relativeEndpoint.includes("\\")) {
    throw new Error("External API URLs are not allowed");
  }

  if (relativeEndpoint.split("").some((character) => character.charCodeAt(0) < 32)) {
    throw new Error("Invalid API endpoint");
  }

  while (relativeEndpoint.startsWith("/")) {
    relativeEndpoint = relativeEndpoint.slice(1);
  }

  const candidate = new URL(relativeEndpoint, `${API_BASE_URL.href}/`);

  if (
    candidate.origin !== API_BASE_URL.origin ||
    !candidate.pathname.startsWith(API_PATH_PREFIX)
  ) {
    throw new Error("API endpoint must stay within the configured API");
  }

  return candidate.href;
}

export async function apiRequest(endpoint, options = {}) {
  const safeUrl = validateEndpoint(endpoint);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const response = await fetch(safeUrl, {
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
