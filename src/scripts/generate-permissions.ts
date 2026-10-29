import { promises as fs } from "node:fs";
import path from "node:path";

const MODULES_DIR = "modules";
const ACTIONS_DIR = "actions";
const OUTPUT_DIR = "permissions";
const OUTPUT_FILE = "index.ts";

async function main() {
  const modulesDir = path.resolve(process.cwd(), "src", MODULES_DIR);
  const entries = await fs.readdir(modulesDir, { withFileTypes: true });

  const statement: Record<string, string[]> = {};

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const moduleName = entry.name;
    const actionsDir = path.join(modulesDir, moduleName, ACTIONS_DIR);

    try {
      const files = await fs.readdir(actionsDir, { withFileTypes: true });
      const actionNames = files
        .filter((f) => f.isFile() && f.name.endsWith(".ts") && f.name !== "index.ts")
        .map((f) => path.parse(f.name).name);

      if (actionNames.length) statement[moduleName] = Array.from(new Set(actionNames)).sort();
    } catch {}
  }

  const outputDir = path.resolve(process.cwd(), "src", "generated", OUTPUT_DIR);
  await fs.mkdir(outputDir, { recursive: true });

  const outputFile = path.join(outputDir, OUTPUT_FILE);
  let fileContents: string[] = [];

  fileContents.push(`// This file was auto-generated on ${new Date().toISOString()}.`);
  fileContents.push('// Do not edit manually. Run "npm run permissions:generate" to regenerate.');
  fileContents.push("");
  fileContents.push(`export const permissionStatement = ${JSON.stringify(statement)} as const;`);

  await fs.writeFile(outputFile, fileContents.join("\n"), "utf8");
}

main()
  .then(() => {
    console.log(`Successfully generated permission statement.`);
  })
  .catch((e) => {
    console.error("Failed to generate permission statement.");
    console.error(e);
    process.exit(1);
  });
