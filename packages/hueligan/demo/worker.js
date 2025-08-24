export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    try {
      const response = await env.ASSETS.fetch(request);

      if (response.ok) {
        const headers = new Headers(response.headers);

        // Cache immutable assets forever
        if (url.pathname.match(/\.(js|css|woff2?|png|jpg|jpeg|gif|svg)$/)) {
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          headers.set('Cache-Control', 'public, max-age=3600');
        }

        return new Response(response.body, {
          status: response.status,
          headers
        });
      }

      return response;
    } catch (e) {
      return new Response('Not found', { status: 404 });
    }
  }
};
