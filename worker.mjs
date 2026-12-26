import app from "./.open-next/worker.js";
export * from "./.open-next/worker.js";

export default {
  ...app,
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && ["twolumi.com", "www.twolumi.com"].includes(url.host)) {
      url.protocol = "https:";
      url.hostname = "twolumi.com";
      return Response.redirect(url.href, 308);
    }
    return app.fetch(request, env, ctx);
  },
};
