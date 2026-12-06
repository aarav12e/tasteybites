import assert from "node:assert/strict";
import { describe, it } from "node:test";

// Test Cloudinary URL optimizer logic directly (pure functions)
function optimizeCloudinaryUrl(url, width = 800) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/f_auto")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

function getCloudinaryBlurUrl(url) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return undefined;
  }
  return url.replace("/upload/", "/upload/e_blur:1000,q_1,w_20/");
}

describe("Web Cloudinary helpers", () => {
  it("injects f_auto,q_auto,w_N into Cloudinary URLs", () => {
    const input = "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg";
    assert.equal(
      optimizeCloudinaryUrl(input, 600),
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_600/v1312461204/sample.jpg"
    );
    assert.equal(
      getCloudinaryBlurUrl(input),
      "https://res.cloudinary.com/demo/image/upload/e_blur:1000,q_1,w_20/v1312461204/sample.jpg"
    );
  });

  it("leaves non-Cloudinary URLs unchanged", () => {
    const other = "https://example.com/photo.jpg";
    assert.equal(optimizeCloudinaryUrl(other, 600), other);
    assert.equal(getCloudinaryBlurUrl(other), undefined);
  });
});
