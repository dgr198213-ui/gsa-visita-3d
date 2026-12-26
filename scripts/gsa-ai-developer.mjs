import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL;
const task = process.env.GSA_TASK;
if (!apiKey || !model || !task) throw new Error("Faltan OPENAI_API_KEY, OPENAI_MODEL o GSA_TASK.");
if (task.length > 3000) throw new Error("La tarea supera el límite de 3.000 caracteres para controlar contexto y coste.");
const run = (cmd, args, opts={}) => execFileSync(cmd, args, { encoding:"utf8", stdio:["ignore","pipe","pipe"], ...opts });
const normalize = value => value.replace(/\s+/g, " ").trim();
const taskFingerprint = createHash("sha256").update(normalize(task)).digest("hex");
const runId = process.env.GITHUB_RUN_ID;
const runAttempt = process.env.GITHUB_RUN_ATTEMPT;
if (!runId || !runAttempt) throw new Error("Faltan GITHUB_RUN_ID o GITHUB_RUN_ATTEMPT.");
const branch = `ai/gsa-visita-3d-${runId}-${runAttempt}-${taskFingerprint.slice(0,8)}`;

// Idempotencia: no gastar créditos si ya existe un PR abierto para esta tarea.
const openPrs = JSON.parse(run("gh", ["pr","list","--state","open","--base","main","--json","number,title,body,headRefName"]));
const duplicate = openPrs.find(pr =>
  pr.body?.includes(`<!-- gsa-ai-task:${taskFingerprint} -->`) ||
  (pr.body && normalize(pr.body).includes(normalize(task)))
);
if (duplicate) {
  console.log(JSON.stringify({ skipped:true, reason:"duplicate-open-pr", pullRequest:duplicate.number, url:`https://github.com/${process.env.GITHUB_REPOSITORY}/pull/${duplicate.number}` }));
  process.exit(0);
}
if (run("git", ["ls-remote","--heads","origin",`refs/heads/${branch}`]).trim()) {
  throw new Error(`La rama ${branch} ya existe; se detiene antes de consumir créditos.`);
}

const tracked = run("git", ["ls-files"]).trim().split("\n").filter(Boolean);
const allowed = tracked.filter(p => /^(src|tests?|docs|public)\//.test(p) && /\.(tsx?|jsx?|css|md|json|svg)$/.test(p));
let budget = 85000, context = [];
for (const path of allowed) {
  try {
    const content = readFileSync(path, "utf8");
    if (content.length > 18000 || content.length > budget) continue;
    context.push(`\n--- FILE: ${path} ---\n${content}`);
    budget -= content.length;
    if (budget <= 0) break;
  } catch {}
}
if (!context.length) throw new Error("No se encontraron archivos de código para analizar.");
const prompt = [
  "Eres un ingeniero senior que mejora el proyecto GSA Visita 3D.",
  "Analiza el código real incluido y realiza la tarea solicitada mediante un parche unified diff.",
  "Devuelve EXCLUSIVAMENTE un unified diff válido, sin Markdown ni explicaciones. Usa rutas relativas desde la raíz.",
  "Solo puedes modificar o crear archivos dentro de src/, tests/, docs/ o public/. No borres archivos. No cambies dependencias, workflows, secretos, configuración de despliegue ni datos técnicos validados.",
  "No inventes capacidades, cálculos, cargas admisibles, cumplimiento normativo ni datos de fabricante. La geometría es conceptual y debe seguir etiquetada como tal.",
  "Prioriza accesibilidad, responsive, rendimiento y mantenibilidad. Mantén TypeScript estricto y el stack existente.",
  "Si la tarea no se puede resolver con seguridad o el contexto es insuficiente, devuelve exactamente: NO_SAFE_PATCH",
  "\nTAREA:\n" + task,
  "\nCONTEXTO DEL REPOSITORIO:\n" + context.join("\n")
].join("\n");
const response = await fetch("https://api.openai.com/v1/responses", {
  method:"POST",
  headers:{ "authorization":`Bearer ${apiKey}`, "content-type":"application/json" },
  body:JSON.stringify({ model, instructions:"Genera cambios de código conservadores y verificables. Nunca afirmes haber ejecutado pruebas.", input:prompt, max_output_tokens:6000, store:false })
});
if (!response.ok) throw new Error(`OpenAI API ${response.status}: ${(await response.text()).slice(0,500)}`);
const data = await response.json();
const text = (data.output ?? []).flatMap(x => x.content ?? []).filter(x => x.type === "output_text").map(x => x.text).join("\n").trim();
if (!text || text === "NO_SAFE_PATCH") throw new Error("El agente no ha producido un parche seguro.");
const patch = text.replace(/^\`\`\`diff\s*/,"").replace(/^\`\`\`\s*$/,"").trim() + "\n";
const oldPaths = [...patch.matchAll(/^--- a\/(.+)$/gm)].map(m=>m[1]);
const newPaths = [...patch.matchAll(/^\+\+\+ b\/(.+)$/gm)].map(m=>m[1]);
const paths = [...new Set([...oldPaths, ...newPaths])];
const isAllowedPath = p => !p.startsWith("/") && !p.split("/").includes("..") && /^(src|tests?|docs|public)\//.test(p);
if (!newPaths.length || patch.includes("+++ /dev/null") || paths.some(p => !isAllowedPath(p))) {
  throw new Error("El parche contiene rutas fuera del ámbito permitido o intenta borrar archivos.");
}
const patchFile = resolve(".gsa-ai.patch");
writeFileSync(patchFile, patch, { mode:0o600 });
// Models may emit correct diff content with inaccurate hunk line counts.
 // --recount recalculates those counts while retaining Git's patch validation.
run("git", ["apply","--recount","--check",patchFile]);
run("git", ["apply","--recount",patchFile]);
unlinkSync(patchFile);
const changedPaths = [...new Set([
  ...run("git", ["diff","--name-only"]).trim().split("\n"),
  ...run("git", ["ls-files","--others","--exclude-standard"]).trim().split("\n")
].filter(Boolean))];
if (!changedPaths.length) throw new Error("El parche no ha modificado ningún archivo.");
if (changedPaths.some(p => !isAllowedPath(p))) {
  throw new Error(`El parche ha producido cambios fuera del ámbito permitido: ${changedPaths.filter(p => !isAllowedPath(p)).join(", ")}`);
}
const changed = changedPaths.map(p => `- ${p}`).join("\n");
run("git", ["checkout","-b",branch]);
run("npm", ["test"]);
run("npm", ["run","lint"]);
run("npm", ["run","build"]);
run("git", ["config","user.name","github-actions[bot]"]);
run("git", ["config","user.email","41898282+github-actions[bot]@users.noreply.github.com"]);
run("git", ["add","--",...changedPaths]);
const stagedPaths = run("git", ["diff","--cached","--name-only"]).trim().split("\n").filter(Boolean);
if (!stagedPaths.length || stagedPaths.some(p => !isAllowedPath(p))) {
  throw new Error("El área preparada contiene rutas vacías o fuera del ámbito permitido.");
}
run("git", ["commit","-m","feat(ai): GSA Visita 3D improvement","-m",`GSA-AI-Task: ${taskFingerprint}`]);
run("git", ["push","origin",branch]);
const title = `GSA Visita 3D: mejora asistida por IA`;
const body = [
  "## Tarea solicitada", task,
  "## Archivos modificados", changed,
  "## Validaciones", "- npm test: correcto", "- npm run lint: correcto", "- npm run build: correcto",
  `<!-- gsa-ai-task:${taskFingerprint} -->`,
  "## Trazabilidad", `- Modelo: ${model}`, `- Tokens entrada/salida: ${data.usage?.input_tokens ?? "N/D"} / ${data.usage?.output_tokens ?? "N/D"}`,
  "- Revisión humana obligatoria antes de fusionar."
].join("\n");
run("gh", ["pr","create","--draft","--base","main","--head",branch,"--title",title,"--body",body]);
console.log(JSON.stringify({ branch, model, usage:data.usage ?? null, changed }));
