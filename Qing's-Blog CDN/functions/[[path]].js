import { handleRequest } from "../src/handler.js";

export async function onRequest(context) {
  return handleRequest(context.request, context.env || {});
}
