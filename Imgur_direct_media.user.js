// ==UserScript==
// @name        Imgur direct image/media page without HTML
// @icon        https://www.google.com/s2/favicons?sz=64&domain=imgur.com
// @description Prevents Imgur from redirecting direct media URLs to their HTML page, keeping the correct file extension for images, GIFs and videos.
// @downloadURL https://raw.githubusercontent.com/ddCeka/imgur-direct-media/master/Imgur_direct_media.user.js
// @updateURL   https://raw.githubusercontent.com/ddCeka/imgur-direct-media/master/Imgur_direct_media.user.js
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
// @version     3.4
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

  // Stop Imgur's SPA bundle from loading and overwriting our DOM.
  window.stop();

  const isVideo = media.contentType === "video/mp4";
  const mediaElement = isVideo
    ? `<video src="${media.url}" controls autoplay loop playsinline></video>`
    : `<img src="${media.url}" alt="${imageId}">`;

  document.documentElement.innerHTML = `
    <head>
      <title>${imageId}.${media.contentType.split("/")[1]}</title>
      <style>
        html, body {
          margin: 0;
          min-height: 100%;
          background: #0e0e0e;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        img, video {
          max-width: 100vw;
          max-height: 100vh;
        }
        img.zoomable {
          cursor: zoom-in;
        }
        img.zoomed {
          max-width: none;
          max-height: none;
          cursor: zoom-out;
          margin: auto;
        }
        #speed-hud {
          position: fixed;
          top: 16px;
          right: 16px;
          padding: 6px 10px;
          border-radius: 4px;
          background: rgba(0, 0, 0, 0.75);
          color: #fff;
          font: 600 13px/1 system-ui, sans-serif;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s ease;
        }
        #speed-hud.visible {
          opacity: 1;
        }
      </style>
    </head>
    <body>${mediaElement}</body>
  `;

  if (isVideo) {
    const video = document.querySelector("video");
    const hud = document.createElement("div");
    hud.id = "speed-hud";
    document.body.appendChild(hud);

    let hudTimer;
    const showSpeed = (rate) => {
      hud.textContent = `${rate}x`;
      hud.classList.add("visible");
      clearTimeout(hudTimer);
      hudTimer = setTimeout(() => hud.classList.remove("visible"), 800);
    };

    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) { return; }

      if (e.key === "<") {
        video.playbackRate = Math.max(0.25, +(video.playbackRate - 0.25).toFixed(2));
        showSpeed(video.playbackRate);
        return;
      }
      if (e.key === ">") {
        video.playbackRate = Math.min(4, +(video.playbackRate + 0.25).toFixed(2));
        showSpeed(video.playbackRate);
        return;
      }

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          video.paused ? video.play() : video.pause();
          break;
        case "m":
          video.muted = !video.muted;
          break;
        case "arrowleft":
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 5);
          break;
        case "arrowright":
          e.preventDefault();
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
          break;
        case "arrowup":
          e.preventDefault();
          video.volume = Math.min(1, video.volume + 0.1);
          break;
        case "arrowdown":
          e.preventDefault();
          video.volume = Math.max(0, video.volume - 0.1);
          break;
        case "f":
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else {
            video.requestFullscreen();
          }
          break;
      }
    });
  } else {
    const img = document.querySelector("img");
    const updateZoomability = () => {
      const overflows = img.naturalWidth > window.innerWidth || img.naturalHeight > window.innerHeight;
      img.classList.toggle("zoomable", overflows && !img.classList.contains("zoomed"));
    };

    img.addEventListener("load", updateZoomability);
    window.addEventListener("resize", updateZoomability);
    img.addEventListener("click", (e) => {
      if (!img.classList.contains("zoomable") && !img.classList.contains("zoomed")) { return; }

      const wasZoomed = img.classList.contains("zoomed");
      const ratioX = e.offsetX / img.clientWidth;
      const ratioY = e.offsetY / img.clientHeight;

      img.classList.toggle("zoomed");
      updateZoomability();

      if (!wasZoomed) {
        window.scrollTo(
          img.offsetLeft + ratioX * img.clientWidth - window.innerWidth / 2,
          img.offsetTop + ratioY * img.clientHeight - window.innerHeight / 2
        );
      }
    });
  }
};

renderDirectMedia();
