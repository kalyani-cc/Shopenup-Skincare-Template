const fs = require("fs");
const path = require("path");

const targets = [
  path.join(".next", "cache"),
  path.join(".next", "trace"),
];

for (const target of targets) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    console.log(`Removed ${target}`);
  }
}
