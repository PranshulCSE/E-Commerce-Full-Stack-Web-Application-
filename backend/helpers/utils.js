function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toTrimmedString(value) {
  return typeof value === "string" ? value.trim() : "";
}

module.exports = { escapeRegExp, toTrimmedString };
