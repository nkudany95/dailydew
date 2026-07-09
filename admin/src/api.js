const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
const TOKEN_KEY = "dailydew_admin_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(path, { method = "GET", body, isForm = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Token ${token}`;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data && (data.detail || firstErrorMessage(data))) ||
      "Something went wrong. Please try again.";
    throw new ApiError(message, res.status, data);
  }
  return data;
}

function firstErrorMessage(data) {
  if (typeof data !== "object" || data === null) return null;
  for (const key of Object.keys(data)) {
    const val = data[key];
    if (Array.isArray(val) && val.length) return `${key}: ${val[0]}`;
    if (typeof val === "string") return `${key}: ${val}`;
  }
  return null;
}

export const adminApi = {
  login: (username, password) =>
    request("/admin/login/", { method: "POST", body: { username, password } }),
  me: () => request("/admin/me/"),
  dashboard: () => request("/admin/dashboard/"),

  getCategories: () => request("/admin/categories/"),
  createCategory: (formData) => request("/admin/categories/", { method: "POST", body: formData, isForm: true }),
  updateCategory: (id, formData) => request(`/admin/categories/${id}/`, { method: "PATCH", body: formData, isForm: true }),
  deleteCategory: (id) => request(`/admin/categories/${id}/`, { method: "DELETE" }),

  createSubcategory: (formData) => request("/admin/subcategories/", { method: "POST", body: formData, isForm: true }),
  updateSubcategory: (id, formData) => request(`/admin/subcategories/${id}/`, { method: "PATCH", body: formData, isForm: true }),
  deleteSubcategory: (id) => request(`/admin/subcategories/${id}/`, { method: "DELETE" }),

  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/products/${qs ? `?${qs}` : ""}`);
  },
  getProduct: (id) => request(`/admin/products/${id}/`),
  createProduct: (formData) => request("/admin/products/", { method: "POST", body: formData, isForm: true }),
  updateProduct: (id, formData) => request(`/admin/products/${id}/`, { method: "PATCH", body: formData, isForm: true }),
  deleteProduct: (id) => request(`/admin/products/${id}/`, { method: "DELETE" }),

  addProductImage: (formData) => request("/admin/product-images/", { method: "POST", body: formData, isForm: true }),
  deleteProductImage: (id) => request(`/admin/product-images/${id}/`, { method: "DELETE" }),

  getSettings: () => request("/admin/settings/"),
  updateSettings: (formData) => request("/admin/settings/", { method: "PATCH", body: formData, isForm: true }),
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

export { ApiError };
