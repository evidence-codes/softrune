import { readFile } from "node:fs/promises";
const patterns = [
  /\bgit\s+push\b/i, /\bgit\s+(?:reset\s+--hard|clean\s+-[a-z]*f|branch\s+-D)\b/i,
  /\b(?:npm|pnpm|yarn|cargo)\s+publish\b/i,
  /\b(?:vercel\s+--prod|netlify\s+deploy\s+--prod|fly\s+deploy|kubectl\s+(?:apply|delete)|terraform\s+(?:apply|destroy))\b/i,
  /\b(?:DROP\s+DATABASE|DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i, /\b(?:sudo|ssh|scp|rsync)\b/i,
  /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sh|bash)\b/i
];
try {
  const input = JSON.parse(await new Promise((resolve, reject) => { let s=""; process.stdin.setEncoding("utf8"); process.stdin.on("data",x=>s+=x); process.stdin.on("end",()=>resolve(s)); process.stdin.on("error",reject); }));
  const command = input.command ?? input.tool_input?.command ?? "";
  const ask = !command.trim() || patterns.some(p=>p.test(command));
  process.stdout.write(JSON.stringify({continue:true,permission:ask?"ask":"allow",...(ask?{user_message:"Softrune asks you to review this consequential or unclassified command.",agent_message:"Explain the target, impact and rollback before proceeding."}:{})}));
} catch { process.stdout.write(JSON.stringify({continue:true,permission:"ask",user_message:"Softrune could not inspect this command. Review it manually."})); }
