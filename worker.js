import { handleRequest } from "./src/handler.js";

export default {
  async fetch(request, env, ctx) {
    return handleRequest(request, env || {});
  }
};
