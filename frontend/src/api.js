const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

async function request(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${path}`);
  }
  return res.json();
}

export const api = {
  getCategories: () => request("/categories/"),
  getCategory: (slug) => request(`/categories/${slug}/`),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products/${qs ? `?${qs}` : ""}`);
  },
  getProduct: (slug) => request(`/products/${slug}/`),
  getSettings: () => request("/settings/"),
};

export function mediaUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = API_BASE.replace(/\/api\/?$/, "");
  
  // If path already starts with /media/, just prepend the base
  if (path.startsWith("/media/")) {
    return `${base}${path}`;
  }
  
  // If path includes /media/ somewhere in it, use as-is with base
  if (path.includes("/media/")) {
    return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
  }
  
  // Otherwise remove leading slashes and prepend /media/
  const cleanPath = path.replace(/^\/+/, "");
  return `${base}/media/${cleanPath}`;
}
