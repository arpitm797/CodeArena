import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export type CodeRunResult = {
  stdout: string;
  stderr: string;
  compile_output: string;
  status: { id: number; description: string };
};

const MAX_OUTPUT_BYTES = 1024 * 1024;
const TIME_LIMIT_MS = 10000;
const IMAGE_BY_LANGUAGE = {
  javascript: "node:22-alpine",
  python: "python:3.12-alpine",
  cpp: "gcc:14",
} as const;

function removeContainer(containerName: string) {
  const cleanup = spawn("docker", ["rm", "--force", containerName], { windowsHide: true, stdio: "ignore" });
  cleanup.on("error", () => {});
}

function runProcess(args: string[], stdin: string, containerName: string, timeoutMs = TIME_LIMIT_MS) {
  return new Promise<{ code: number | null; stdout: string; stderr: string; timedOut: boolean }>((resolve, reject) => {
    const child = spawn("docker", args, { windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let outputBytes = 0;
    let timedOut = false;
    let outputExceeded = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
      removeContainer(containerName);
    }, timeoutMs);

    function collect(target: "stdout" | "stderr", chunk: Buffer) {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        child.kill();
        removeContainer(containerName);
        return;
      }
      if (target === "stdout") stdout += chunk.toString("utf8");
      else stderr += chunk.toString("utf8");
    }

    child.stdout.on("data", (chunk: Buffer) => collect("stdout", chunk));
    child.stderr.on("data", (chunk: Buffer) => collect("stderr", chunk));
    child.on("error", (error) => {
      clearTimeout(timer);
      const code = (error as NodeJS.ErrnoException).code;
      reject(new Error(code === "ENOENT" ? "Docker CLI was not found. Install Docker Desktop and make sure it is on PATH." : `Could not start Docker: ${error.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (outputExceeded) {
        reject(new Error("Program output exceeded the 1 MB limit."));
        return;
      }
      resolve({ code, stdout, stderr, timedOut });
    });
    child.stdin.on("error", () => {});
    child.stdin.end(stdin);
  });
}

async function ensureDockerImage(image: string, containerName: string) {
  const daemon = await runProcess(["info", "--format", "{{.ServerVersion}}"], "", containerName, 8000);
  if (daemon.code !== 0) {
    throw new Error("Docker is not running. Start Docker Desktop and wait until its engine is ready.");
  }

  const existing = await runProcess(["image", "inspect", image], "", containerName, 8000);
  if (existing.code === 0) return;

  const pulled = await runProcess(["pull", image], "", containerName, 180000);
  if (pulled.code !== 0) {
    const details = pulled.stderr.trim().slice(0, 300);
    throw new Error(`Could not download the ${image} runtime image.${details ? ` ${details}` : " Check Docker Hub access and retry."}`);
  }
}

export async function runInDocker(language: keyof typeof IMAGE_BY_LANGUAGE, source: string, stdin: string): Promise<CodeRunResult> {
  if (source.length > 50000) throw new Error("Code must be 50,000 characters or less.");
  if (stdin.length > 50000) throw new Error("Input must be 50,000 characters or less.");

  const directory = await mkdtemp(join(tmpdir(), "codearena-run-"));
  const sourcePath = join(directory, language === "cpp" ? "main.cpp" : language === "python" ? "main.py" : "main.js");
  const containerName = `codearena-${randomUUID()}`;

  try {
    await ensureDockerImage(IMAGE_BY_LANGUAGE[language], containerName);
    await writeFile(sourcePath, source, { encoding: "utf8" });
    const runCommand = language === "javascript"
      ? ["node", "/workspace/main.js"]
      : language === "python"
        ? ["/workspace/main.py"]
        : ["sh", "-c", "g++ -std=c++17 -O2 /workspace/main.cpp -o /tmp/main 2>/tmp/compile.log || { cat /tmp/compile.log >&2; exit 86; }; exec /tmp/main"];
    const entrypoint = language === "python" ? ["--entrypoint", "python3"] : [];

    const args = [
      "run", "--rm", "--interactive",
      "--name", containerName,
      "--network", "none",
      "--cpus", "0.5",
      "--memory", "256m",
      "--memory-swap", "256m",
      "--pids-limit", "64",
      "--read-only",
      "--security-opt", "no-new-privileges",
      "--cap-drop", "ALL",
      "--user", "65534:65534",
      "--workdir", "/tmp",
      "--tmpfs", "/tmp:rw,nosuid,nodev,size=64m",
      "--mount", `type=bind,source=${directory},target=/workspace,readonly`,
      "--env", "PYTHONDONTWRITEBYTECODE=1",
      ...entrypoint,
      IMAGE_BY_LANGUAGE[language],
      ...runCommand,
    ];

    const run = await runProcess(args, stdin, containerName);
    if (run.timedOut) {
      return { stdout: run.stdout, stderr: run.stderr, compile_output: "", status: { id: 5, description: "Time Limit Exceeded (10 seconds)" } };
    }

    if (run.code === 125 || run.code === 126 || run.code === 127 || /cannot connect to the docker daemon|error during connect|docker daemon is not running|unable to find image|pull access denied|manifest unknown/i.test(run.stderr)) {
      throw new Error(`Docker could not run the code. ${run.stderr.trim().slice(0, 400) || "Make sure Docker Desktop is running and the required runtime image can be pulled."}`);
    }
    if (language === "cpp" && run.code === 86) {
      return { stdout: "", stderr: run.stderr, compile_output: run.stderr, status: { id: 6, description: "Compilation Error" } };
    }
    if (run.code === 0) {
      return { stdout: run.stdout, stderr: run.stderr, compile_output: "", status: { id: 3, description: "Accepted" } };
    }
    return { stdout: run.stdout, stderr: run.stderr, compile_output: "", status: { id: 11, description: "Runtime Error" } };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
