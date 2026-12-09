export type SsoProviderId = "wecom" | "dingtalk" | "oidc";

export interface SsoProvider {
  id: SsoProviderId;
  label: string;
}

const KNOWN_PROVIDERS: Record<SsoProviderId, SsoProvider> = {
  wecom: { id: "wecom", label: "企业微信" },
  dingtalk: { id: "dingtalk", label: "钉钉" },
  oidc: { id: "oidc", label: "SSO 单点登录" },
};

/**
 * SSO 按钮按环境变量 `SSO_PROVIDERS`（逗号分隔）渲染：
 * 默认空 → 不渲染分隔线与按钮区（需求文档 §2.2 / §3.2）。
 * 首版未接入外部 IdP，开启后由后续 provider 实现消费该配置。
 */
export function getSsoProviders(): SsoProvider[] {
  return parseSsoProviders(process.env.SSO_PROVIDERS);
}

/** 纯函数版本，便于单测（不依赖 process.env）。 */
export function parseSsoProviders(raw: string | undefined): SsoProvider[] {
  const ids = (raw ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item): item is SsoProviderId => item in KNOWN_PROVIDERS);

  return Array.from(new Set(ids)).map((id) => KNOWN_PROVIDERS[id]);
}
