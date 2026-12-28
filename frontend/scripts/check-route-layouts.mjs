import { readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const localeDirectory = fileURLToPath(
  new URL("../app/[locale]/", import.meta.url),
);

async function findPages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const pages = await Promise.all(
    entries
      .filter((entry) => !entry.name.startsWith("_"))
      .map(async (entry) => {
        const location = path.join(directory, entry.name);
        if (entry.isDirectory()) return findPages(location);
        return /^page\.(tsx?|jsx?)$/.test(entry.name) ? [location] : [];
      }),
  );
  return pages.flat();
}

const pages = await findPages(localeDirectory);
const misplaced = pages
  .map((page) => path.relative(localeDirectory, page))
  .filter((page) => !["(public)", "staff"].includes(page.split(path.sep)[0]));

if (misplaced.length > 0) {
  console.error("Pages outside the public and staff layouts:");
  for (const page of misplaced) console.error("  " + page);
  console.error("Place public pages in app/[locale]/(public), or define the appropriate layout for a new protected area.");
  process.exitCode = 1;
} else {
  console.log("All localized pages belong to the public or staff layout.");
}
