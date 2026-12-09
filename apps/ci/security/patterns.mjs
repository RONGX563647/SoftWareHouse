/**
 * 分层漏洞过滤：规则定义。
 *
 * 每个规则 = 一层 + 一个可执行的检测器。宁可少报也不要误报到没人看，
 * 因此这里的模式都针对明确的高风险写法，而不是宽泛的"包含 password 字样"。
 *
 * 规则 id 形如 `<layer>/<slug>`，allowlist 通过 id + 路径豁免。
 */

/** 第一层：硬编码凭据。 */
export const SECRET_RULES = [
  {
    id: "secrets/private-key",
    description: "私钥块",
    severity: "critical",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/,
  },
  {
    id: "secrets/aws-access-key",
    description: "AWS Access Key ID",
    severity: "high",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    id: "secrets/github-token",
    description: "GitHub token",
    severity: "critical",
    pattern: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/,
  },
  {
    id: "secrets/provider-key",
    description: "Anthropic / OpenAI / Stripe 风格密钥",
    severity: "critical",
    pattern: /\b(?:sk-ant-|sk-proj-|sk-live-)[A-Za-z0-9_-]{20,}\b/,
  },
  {
    id: "secrets/connection-string",
    description: "含明文密码的远程连接串",
    severity: "high",
    // 只针对远程主机：localhost / 127.0.0.1 / docker 内部服务名属于本地开发，
    // 不构成泄露。这些由 compose/dev 配置合法承载。排除必须作用在主机名上
    // （userinfo 之后），否则 softfactory:softfactory@localhost 仍会命中。
    pattern:
      /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:@/]+:[^\s@/]+@(?!localhost[:\/]|127\.0\.0\.1[:\/]|postgres[:\/]|db[:\/]|\[::1\])/i,
  },
  {
    id: "secrets/assigned-credential",
    description: "直接赋值的密钥/口令字面量",
    severity: "high",
    // 排除 ${...}、process.env、占位符与短值。
    pattern:
      /\b(?:api[_-]?key|secret|password|passwd|access[_-]?token|auth[_-]?secret)\b\s*[:=]\s*["'`](?!\$\{)(?!<)(?![a-z-]*placeholder)(?![A-Z_]+$)[^"'`\s]{16,}["'`]/i,
  },
];

/**
 * 第二层：危险代码写法。
 * `lang` 决定在哪些扩展名上检测，避免误伤 markdown 文档。
 */
export const CODE_RULES = [
  {
    id: "code/eval",
    description: "eval / new Function 动态执行",
    severity: "high",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    pattern: /(?<![\w.])eval\s*\(|\bnew\s+Function\s*\(/,
  },
  {
    id: "code/shell-injection",
    description: "child_process 拼接插值命令",
    severity: "high",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    pattern: /\b(?:exec|execSync|spawnSync|spawn)\s*\(\s*`[^`]*\$\{/,
  },
  {
    id: "code/dangerously-set-html",
    description: "dangerouslySetInnerHTML 未净化注入",
    severity: "high",
    lang: ["tsx", "jsx"],
    pattern: /dangerouslySetInnerHTML\s*=\s*\{\{/,
  },
  {
    id: "code/tls-disabled",
    description: "禁用 TLS 校验",
    severity: "critical",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    pattern: /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*[=:]\s*["']?0/,
  },
  {
    id: "code/weak-hash",
    description: "MD5 / SHA1 用于安全用途",
    severity: "high",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    pattern: /createHash\s*\(\s*["'`](?:md5|sha1)["'`]\s*\)/i,
  },
  {
    id: "code/raw-sql-template",
    description: "原始 SQL 中使用模板插值（注入风险）",
    severity: "high",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    pattern: /\$(?:query|execute)Raw(?:Unsafe)?\s*`[^`]*\$\{/,
  },
  {
    id: "code/insecure-random",
    description: "安全场景使用 Math.random",
    severity: "medium",
    lang: ["ts", "tsx", "js", "mjs", "cjs"],
    // 仅当结果被用于 token/id/secret 命名附近时提示。
    pattern:
      /(?:token|secret|salt|nonce|otp|activation)[a-z]*\s*[:=][^;\n]{0,40}Math\.random\s*\(/i,
  },
];

/** 第四层：基础设施配置。 */
export const INFRA_RULES = [
  {
    id: "infra/docker-latest-tag",
    description: "Dockerfile 使用 :latest 或省略 tag",
    severity: "medium",
    lang: ["Dockerfile"],
    pattern: /^\s*FROM\s+[^\s:]+(?::latest)?(?:\s+AS\s+\w+)?\s*$/im,
  },
  {
    id: "infra/docker-run-root",
    description: "容器以 root 运行",
    severity: "high",
    lang: ["Dockerfile"],
    pattern: /^\s*USER\s+root\s*$/im,
  },
  {
    id: "infra/docker-secret-arg",
    description: "Dockerfile 通过 ARG/ENV 传递敏感值",
    severity: "high",
    lang: ["Dockerfile"],
    pattern: /^\s*(?:ARG|ENV)\s+\w*(?:PASSWORD|SECRET|TOKEN|KEY)\w*\s*[=\s]/im,
  },
  {
    id: "infra/compose-default-password",
    description: "非开发环境 Compose 中硬编码口令",
    severity: "medium",
    lang: ["yml", "yaml"],
    // dev/CI 的本地库默认口令是有意为之；仅在非 dev 命名且非 workflows
    // 目录时提示。文件级过滤在 scan.mjs 中完成。
    pattern:
      /^\s*(?:POSTGRES_PASSWORD|MYSQL_ROOT_PASSWORD|REDIS_PASSWORD)\s*:\s*(?!\$\{)[^\s#]+/im,
  },
  {
    id: "infra/nginx-missing-security-headers",
    description: "反向代理未设置基础安全响应头",
    severity: "low",
    lang: ["conf"],
    // 文件级规则：由 scan.mjs 在整份文件上判定，不参与逐行匹配，
    // 否则每个 location 块都会重复报一次。
    fileLevel: true,
    pattern: /location\s+\/\s*\{/,
  },
];

export const ALL_RULES = [...SECRET_RULES, ...CODE_RULES, ...INFRA_RULES];
