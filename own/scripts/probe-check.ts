const upstream = "https://api.github.com";
const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const { pathname, search } = new URL(request.url);
    const response = await fetch(`${upstream}${pathname}${search}`, { headers: { Authorization: request.headers.get("Authorization") ?? "", Accept: "application/vnd.github+json" } });
    const body = await response.json();
    if (pathname.includes("/git/trees/")) {
      body.tree = body.tree.flatMap((item: { path: string }) => (item.path.startsWith("own/") ? [{ ...item, path: item.path.slice(4) }] : []));
    }
    return Response.json(body, { status: response.status });
  },
});
const run = Bun.spawn(["bun", `${import.meta.dir}/changelog.ts`, "check"], { env: { ...process.env, GITHUB_API_URL: `http://127.0.0.1:${server.port}` }, stdio: ["ignore", "inherit", "inherit"] });
const code = await run.exited;
server.stop(true);
process.exit(code);
