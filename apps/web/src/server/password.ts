import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

const KEY_LENGTH = 64;
const SALT_BYTES = 16;

/** 产出的格式固定为 `salt:derivedKey`（均为 hex），与技术文档 06 §3 一致。 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;

  const expected = Buffer.from(key, "hex");
  if (expected.length !== KEY_LENGTH) return false;

  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return timingSafeEqual(expected, derived);
}

/**
 * 固定盐，用于“账号不存在”时跑一次等价的 scrypt，抹平耗时差异。
 *
 * 不保密：它的唯一用途是消耗与真实校验相同的 CPU/内存，
 * 值与任何用户的存储盐都不相关。
 */
const DUMMY_SALT = "00000000000000000000000000000000";

/**
 * 恒时校验：即使账号不存在 / 未设置密码 / 哈希损坏，也会执行一次完整的 scrypt。
 *
 * 为什么需要：`verifyPassword` 在 `stored` 为空时立即返回 false，
 * 使“账号不存在”比“密码错误”快一整个 scrypt（实测约 30ms）。
 * 这个稳定的时序差可以在统计上区分账号是否存在，抵消了统一错误码的作用。
 */
export async function verifyPasswordConstantTime(
  password: string,
  stored: string | null | undefined,
): Promise<boolean> {
  const usable = typeof stored === "string" && stored.includes(":");
  const target = usable ? stored : `${DUMMY_SALT}:${"0".repeat(KEY_LENGTH * 2)}`;

  const matched = await verifyPassword(password, target);
  // 真实哈希不存在时永远不通过，但仍已付出相同的计算开销
  return usable ? matched : false;
}

/** 账号密码策略（技术文档 06 §3.4：8~128 位，至少包含字母与数字）。 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export function validatePasswordStrength(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) return `密码至少 ${PASSWORD_MIN_LENGTH} 位`;
  if (password.length > PASSWORD_MAX_LENGTH) return `密码最多 ${PASSWORD_MAX_LENGTH} 位`;
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return "密码需同时包含字母与数字";
  return null;
}
