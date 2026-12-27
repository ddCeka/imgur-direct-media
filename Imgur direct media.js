// ==UserScript==
// @name        Imgur direct image/media page without HTML
// @icon        https://www.google.com/s2/favicons?sz=64&domain=imgur.com
// @description Prevents Imgur from redirecting direct media URLs to their HTML page, keeping the correct file extension for images, GIFs and videos.
// @include     /^https?:\/\/imgur\.com\/(?:.+-)?[A-Za-z0-9]+$/
// @exclude     *imgur.com/vidgif
// @exclude     *imgur.com/jobs
// @exclude     *imgur.com/about
// @exclude     *imgur.com/apps
// @exclude     *imgur.com/tos
// @exclude     *imgur.com/privacy
// @exclude     *imgur.com/removalrequest
// @exclude     *imgur.com/advertise
// @exclude     *imgur.com/blog
// @exclude     *imgur.com/random
// @exclude     *imgur.com/search
// @exclude     *imgur.com/*.webm
// @exclude     *imgur.com/upload
// @version     3.1
// @license     MIT
// @grant       none
// @run-at      document-start
// ==/UserScript==

const contentTypes = ["image/gif", "video/mp4", "image/jpeg", "image/png"];

const renderDirectMedia = async function () {
  const match = window.location.href.match(
    /^https?:\/\/imgur\.com\/(?:.+-)?([A-Za-z0-9]+)$/
  );
  if (!match) { return; }

  const imageId = match[1];

  const checks = contentTypes.map(async (contentType) => {
    const extension = contentType.split("/")[1];
    const url = `https://i.imgur.com/${imageId}.${extension}`;
    const response = await fetch(url, { method: "HEAD" });
    const actualType = response.headers.get("content-type")?.split(";")[0].trim();

    if (response.ok && actualType === contentType) {
      return { url, contentType };
    }
    return null;
  });

  const results = await Promise.all(checks);
  const media = results.find(Boolean);
  if (!media) { return; }

  // Stop Imgur's SPA bundle from loading and overwriting DOM.
  window.stop();

  const mediaElement = media.contentType === "video/mp4"
    ? `<video src="${media.url}" controls autoplay loop playsinline></video>`
    : `<img src="${media.url}" alt="${imageId}">`;

  document.documentElement.innerHTML = `
    <head>
      <title>${imageId}.${media.contentType.split("/")[1]}</title>
      <style>
        html, body {
          margin: 0;
          height: 100%;
          background: #0e0e0e;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        img, video {
          max-width: 100%;
          max-height: 100%;
        }
      </style>
    </head>
    <body>${mediaElement}</body>
  `;
};

renderDirectMedia();
