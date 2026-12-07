import nextWorker from './.open-next/worker.js';

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js';

const worker = {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (
      url.hostname === 'www.avsarpath.com' ||
      (url.hostname === 'avsarpath.com' && url.protocol === 'http:')
    ) {
      url.protocol = 'https:';
      url.hostname = 'avsarpath.com';
      url.port = '';
      return Response.redirect(url, 301);
    }

    return nextWorker.fetch(request, env, ctx);
  },
};

export default worker;
