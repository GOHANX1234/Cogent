import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

const url = process.env.NEXT_PUBLIC_CONVEX_URL ?? "https://superb-ptarmigan-632.convex.cloud";

export const convex = new ConvexHttpClient(url);
export { api };
