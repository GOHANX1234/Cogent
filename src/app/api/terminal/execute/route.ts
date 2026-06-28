import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exec } from "child_process";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { command } = await req.json();

  if (!command || typeof command !== "string") {
    return NextResponse.json({ error: "Command required" }, { status: 400 });
  }

  const trimmed = command.trim();
  if (!trimmed) {
    return NextResponse.json({ stdout: "", stderr: "", exitCode: 0 });
  }

  const cwd = process.cwd();

  return new Promise<NextResponse>((resolve) => {
    const child = exec(
      trimmed,
      {
        cwd,
        timeout: 60_000,
        maxBuffer: 5 * 1024 * 1024,
        env: {
          ...process.env,
          FORCE_COLOR: "0",
          NO_COLOR: "1",
          CI: "true",
        },
      },
      (error, stdout, stderr) => {
        resolve(
          NextResponse.json({
            stdout: stdout ?? "",
            stderr: error
              ? stderr || error.message
              : stderr ?? "",
            exitCode: error?.code ?? 0,
          })
        );
      }
    );

    child.on("error", (err) => {
      resolve(
        NextResponse.json({
          stdout: "",
          stderr: err.message,
          exitCode: 1,
        })
      );
    });
  });
}
