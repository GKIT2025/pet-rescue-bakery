import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8")).version;
const versionTs = readFileSync("src/version.ts", "utf8");
const name = versionTs.match(/APP_VERSION_NAME = "([^"]+)"/)?.[1];
const code = versionTs.match(/APP_VERSION_CODE = (\d+)/)?.[1];
const gradle = readFileSync("android/app/build.gradle", "utf8");
const gradleName = gradle.match(/versionName "([^"]+)"/)?.[1];
const gradleCode = gradle.match(/versionCode (\d+)/)?.[1];
const appId = gradle.match(/applicationId "([^"]+)"/)?.[1];

const problems = [];
if (pkg !== name || name !== gradleName) problems.push(`versionName mismatch package=${pkg} ts=${name} gradle=${gradleName}`);
if (code !== gradleCode) problems.push(`versionCode mismatch ts=${code} gradle=${gradleCode}`);
if (appId !== "com.gkitpro.petrescuebakery") problems.push(`applicationId is ${appId}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`version ${name} (${code}) ${appId}`);
