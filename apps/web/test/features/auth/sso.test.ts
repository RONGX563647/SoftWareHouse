import { describe, expect, it } from "vitest";
import { getSsoProviders, parseSsoProviders } from "../../../src/features/auth/sso";

describe("parseSsoProviders", () => {
  it("returns an empty list when the env var is absent or blank", () => {
    expect(parseSsoProviders(undefined)).toEqual([]);
    expect(parseSsoProviders("")).toEqual([]);
    expect(parseSsoProviders("   ")).toEqual([]);
    expect(parseSsoProviders(",,,")).toEqual([]);
  });

  it("parses a comma separated list and keeps the known order", () => {
    expect(parseSsoProviders("wecom,dingtalk")).toEqual([
      { id: "wecom", label: "企业微信" },
      { id: "dingtalk", label: "钉钉" },
    ]);
  });

  it("is case-insensitive and trims entries", () => {
    expect(parseSsoProviders(" WeCom , OIDC ")).toEqual([
      { id: "wecom", label: "企业微信" },
      { id: "oidc", label: "SSO 单点登录" },
    ]);
  });

  it("drops unknown providers instead of rendering a broken button", () => {
    expect(parseSsoProviders("wecom,okta")).toEqual([{ id: "wecom", label: "企业微信" }]);
  });

  it("deduplicates repeated ids", () => {
    expect(parseSsoProviders("wecom,wecom")).toHaveLength(1);
  });
});

describe("getSsoProviders", () => {
  it("returns an empty list for the default environment", () => {
    // 默认不配置 SSO_PROVIDERS 时，登录页不应渲染 SSO 区域。
    expect(getSsoProviders()).toEqual([]);
  });
});
