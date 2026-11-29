export const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export function assetUrl(path) {
  // Personal photos belong to public/. Keep their URLs relative to the deployment base.
  return `${import.meta.env.BASE_URL}${String(path).replace(/^\/+/, "")}`;
}
