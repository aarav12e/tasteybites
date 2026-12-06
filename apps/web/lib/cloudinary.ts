export function optimizeCloudinaryUrl(url: string, width = 800): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/f_auto")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

export function getCloudinaryBlurUrl(url: string): string | undefined {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return undefined;
  }
  return url.replace("/upload/", "/upload/e_blur:1000,q_1,w_20/");
}
