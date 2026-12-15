const risky = [/\bgit\s+push\b/i,/\bgit\s+reset\s+--hard\b/i,/\b(?:npm|pnpm|yarn|cargo)\s+publish\b/i,/\b(?:vercel\s+--prod|netlify\s+deploy\s+--prod|fly\s+deploy|kubectl\s+(?:apply|delete)|terraform\s+(?:apply|destroy))\b/i,/\b(?:DROP\s+DATABASE|DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i,/\b(?:sudo|ssh|scp|rsync)\b/i,/\b(?:curl|wget)\b[^\n|]*\|\s*(?:sh|bash)\b/i];
try {
 let raw=""; for await (const chunk of process.stdin) raw+=chunk;
 const event=JSON.parse(raw); const command=event.toolCall?.args?.command ?? event.tool_input?.command ?? event.command ?? "";
 const ask=!command.trim() || risky.some(re=>re.test(command));
 if(ask) process.stdout.write(JSON.stringify({decision:"ask",reason:"Softrune asks for review of this consequential or unclassified command. Confirm its target, impact and rollback."}));
 else process.stdout.write("{}");
} catch { process.stdout.write(JSON.stringify({decision:"deny",reason:"Softrune could not inspect this command; the hook requests a fail-closed denial."})); }
