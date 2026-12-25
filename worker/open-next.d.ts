/** File này do OpenNext sinh ra lúc build, khai báo ở đây để kiểm tra kiểu được cả khi chưa build. */
declare module "*/.open-next/worker.js" {
  const worker: { fetch: (request: Request, env: unknown, context: unknown) => Promise<Response> };
  export default worker;
}
