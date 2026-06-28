import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exec } from "child_process";
import { writeFile, unlink } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code, language } = await req.json();

  if (!code || !language) {
    return NextResponse.json({ error: "Code and language required" }, { status: 400 });
  }

  const ext: Record<string, string> = {
    javascript: "js",
    typescript: "ts",
    python: "py",
  };

  const fileExt = ext[language];
  if (!fileExt) {
    return NextResponse.json({ error: `Execution not supported for ${language}` }, { status: 400 });
  }

  const tmpFile = join(tmpdir(), `cogent_${Date.now()}.${fileExt}`);

  try {
    await writeFile(tmpFile, code);

    const command: Record<string, string> = {
      javascript: `node "${tmpFile}"`,
      python: `python3 "${tmpFile}"`,
    };

    const cmd = command[language];
    if (!cmd) {
      return NextResponse.json({ error: `No runner for ${language}` }, { status: 400 });
    }

    const output = await new Promise<{ stdout: string; stderr: string }>((resolve) => {
      exec(cmd, { timeout: 10000, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
        resolve({
          stdout: stdout || "",
          stderr: error ? (stderr || error.message) : (stderr || ""),
        });
      });
    });

    return NextResponse.json({
      output: output.stdout,
      error: output.stderr,
    });
  } finally {
    await unlink(tmpFile).catch(() => {});
  }
}
