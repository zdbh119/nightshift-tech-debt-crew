import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const PATTERNS = [
  { rule: "local:todo", re: /\b(TODO|FIXME|XXX)\b/, severity: "MINOR" },
  { rule: "local:console", re: /console\.(log|debug)\(/, severity: "MINOR" },
  { rule: "local:eval", re: /\beval\(/, severity: "CRITICAL" }
];

export function scanLocal(root) {
  const issues = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(mjs|js)$/.test(name)) {
        readFileSync(path, "utf8").split("\n").forEach((text, i) => {
          for (const p of PATTERNS) {
            if (p.re.test(text)) {
              issues.push({
                key: `${p.rule}:${relative(root, path)}:${i + 1}`,
                rule: p.rule, severity: p.severity,
                component: relative(root, path), line: i + 1,
                message: text.trim().slice(0, 120), source: "local-scan"
              });
            }
          }
        });
      }
    }
  };
  walk(root);
  return issues;
}

export async function fetchSonarIssues(projectKey, token) {
  const url = new URL("https://sonarcloud.io/api/issues/search");
  url.searchParams.set("componentKeys", projectKey);
  url.searchParams.set("resolved", "false");
  url.searchParams.set("ps", "100");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`SonarQube API ${res.status}`);
  const body = await res.json();
  return (body.issues ?? []).map((i) => ({
    key: i.key, rule: i.rule, severity: i.severity,
    component: i.component, line: i.line ?? null,
    message: i.message, source: "sonarqube-cloud"
  }));
}

export async function fetchQualityGate(projectKey, token) {
  const url = new URL("https://sonarcloud.io/api/qualitygates/project_status");
  url.searchParams.set("projectKey", projectKey);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`SonarQube gate API ${res.status}`);
  const body = await res.json();
  return body.projectStatus?.status ?? "UNKNOWN";
}

const SAFE = new Set(["MINOR", "INFO"]);
export function pickSafe(issues, done) {
  return issues.filter((i) => SAFE.has(i.severity) && !done[i.key]);
}
