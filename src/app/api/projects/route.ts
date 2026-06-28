import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { convex, api } from "@/lib/convex";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await convex.query(api.projects.getUserProjects, {
    userId: session.user.id,
  });

  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, description, language } = await req.json();

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const defaultContent: Record<string, string> = {
    javascript: `// Welcome to Cogent!\nconsole.log("Hello, World!");\n`,
    typescript: `// Welcome to Cogent!\nconst greeting: string = "Hello, World!";\nconsole.log(greeting);\n`,
    python: `# Welcome to Cogent!\nprint("Hello, World!")\n`,
    html: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My Page</title>\n</head>\n<body>\n  <h1>Hello, World!</h1>\n</body>\n</html>\n`,
  };

  const entryFile: Record<string, string> = {
    javascript: "index.js",
    typescript: "index.ts",
    python: "main.py",
    html: "index.html",
  };

  const lang = language ?? "javascript";
  const fileName = entryFile[lang] ?? "index.js";

  const project = await convex.mutation(api.projects.createProject, {
    name,
    description,
    language: lang,
    userId: session.user.id,
    fileName,
    filePath: `/${fileName}`,
    fileContent: defaultContent[lang] ?? "// Start coding!\n",
  });

  return NextResponse.json(project, { status: 201 });
}
