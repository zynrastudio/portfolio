import { initBotId } from 'botid/client/core';

initBotId({
  protect: [
    { path: '/api/check', method: 'POST' },
    { path: '/api/check/report', method: 'POST' },
    { path: '/api/demos/document-chaser', method: 'POST' },
  ],
});
