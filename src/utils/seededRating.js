export function getSeededRating(id) {
  let hash = 0;
  const str = String(id);
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  const normalized = (Math.abs(hash) % 4000) / 1000;
  return (6 + normalized).toFixed(1);
}
