export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Notification Service API',
    version: '1.0.0',
    description: 'API for sending multi-channel notifications (Node.js/PostgreSQL)'
  },
  paths: {
    '/notifications': {
      post: {
        summary: 'Create Notification',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  user_id: { type: 'string' },
                  channels: { type: 'array', items: { type: 'string' } },
                  priority: { type: 'string' },
                  template_name: { type: 'string' },
                  template_data: { type: 'object' },
                  idempotency_key: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { '201': { description: 'Created' } }
      }
    },
    '/notifications/{id}': {
      get: {
        summary: 'Get Notification Status',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'OK' } }
      }
    }
  }
};
