export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startTempSweeper } = await import("./lib/server/temp");
    startTempSweeper();
  }
}
