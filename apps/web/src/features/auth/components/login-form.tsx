"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginForm } from "@/features/auth/components/use-login-form";
import { MAX_ACCOUNT_LENGTH, type FieldErrors } from "@/features/auth/login-form-utils";
import type { SsoProvider } from "@/features/auth/sso";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  returnTo: string;
  ssoProviders: SsoProvider[];
  urlError?: string;
}

export function LoginForm({ returnTo, ssoProviders, urlError }: LoginFormProps) {
  const form = useLoginForm(returnTo, urlError);

  return (
    <form className="space-y-3.5" noValidate onSubmit={form.handleSubmit}>
      <CredentialFields
        account={form.account}
        accountRef={form.accountRef}
        disabled={form.disabled}
        fieldErrors={form.fieldErrors}
        onAccountChange={form.setAccountInput}
        onPasswordChange={form.setPasswordInput}
        password={form.password}
        passwordRef={form.passwordRef}
      />

      <RememberRow
        disabled={form.disabled}
        onForgot={form.handleForgot}
        onRememberChange={form.toggleRemember}
        remember={form.remember}
      />

      <FormMessages forgotHint={form.forgotHint} formError={form.formError} />

      <Button
        aria-busy={form.pending}
        className="h-10 w-full text-sm"
        disabled={form.disabled}
        type="submit"
      >
        {form.pending ? "登录中…" : "登录"}
      </Button>

      {ssoProviders.length > 0 ? (
        <SsoButtons
          disabled={form.disabled}
          onSelect={form.handleSso}
          pendingId={form.ssoPending}
          providers={ssoProviders}
        />
      ) : null}
    </form>
  );
}

function RememberRow({
  remember,
  disabled,
  onRememberChange,
  onForgot,
}: {
  remember: boolean;
  disabled: boolean;
  onRememberChange: (next: boolean) => void;
  onForgot: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <label
        className="flex cursor-pointer items-center gap-2 font-normal text-foreground"
        htmlFor="login-remember"
      >
        <input
          checked={remember}
          className="size-3.5 accent-primary"
          disabled={disabled}
          id="login-remember"
          onChange={(event) => onRememberChange(event.target.checked)}
          type="checkbox"
        />
        记住我
      </label>
      <button
        className="text-primary hover:underline disabled:opacity-60"
        disabled={disabled}
        onClick={onForgot}
        type="button"
      >
        忘记密码？
      </button>
    </div>
  );
}

function FormMessages({
  formError,
  forgotHint,
}: {
  formError: string | null;
  forgotHint: string | null;
}) {
  return (
    <div aria-live="polite" className="min-h-0" role="status">
      {formError ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-700"
          role="alert"
        >
          {formError}
        </div>
      ) : null}
      {forgotHint ? (
        <div className="rounded-md border bg-muted px-2.5 py-2 text-xs text-muted-foreground">
          {forgotHint}
        </div>
      ) : null}
    </div>
  );
}

function CredentialFields({
  account,
  password,
  fieldErrors,
  disabled,
  accountRef,
  passwordRef,
  onAccountChange,
  onPasswordChange,
}: {
  account: string;
  password: string;
  fieldErrors: FieldErrors;
  disabled: boolean;
  accountRef: React.RefObject<HTMLInputElement | null>;
  passwordRef: React.RefObject<HTMLInputElement | null>;
  onAccountChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-muted-foreground" htmlFor="login-account">
          账号 / 邮箱
        </Label>
        <Input
          aria-describedby={fieldErrors.account ? "login-account-error" : undefined}
          aria-invalid={Boolean(fieldErrors.account)}
          autoComplete="username"
          disabled={disabled}
          id="login-account"
          maxLength={MAX_ACCOUNT_LENGTH}
          onChange={(event) => onAccountChange(event.target.value)}
          placeholder="you@company.com"
          ref={accountRef}
          type="text"
          value={account}
        />
        {fieldErrors.account ? (
          <p className="text-xs text-destructive" id="login-account-error" role="alert">
            {fieldErrors.account}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-muted-foreground" htmlFor="login-password">
          密码
        </Label>
        <Input
          aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
          aria-invalid={Boolean(fieldErrors.password)}
          autoComplete="current-password"
          disabled={disabled}
          id="login-password"
          maxLength={128}
          onChange={(event) => onPasswordChange(event.target.value)}
          placeholder="输入密码"
          ref={passwordRef}
          type="password"
          value={password}
        />
        {fieldErrors.password ? (
          <p className="text-xs text-destructive" id="login-password-error" role="alert">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>
    </>
  );
}

function SsoButtons({
  providers,
  pendingId,
  disabled,
  onSelect,
}: {
  providers: SsoProvider[];
  pendingId: string | null;
  disabled: boolean;
  onSelect: (provider: SsoProvider) => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2.5 pt-1.5 text-[10px] text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>或使用企业账号</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className={cn("flex flex-wrap gap-2", providers.length === 1 && "flex-col")}>
        {providers.map((provider) => (
          <Button
            className={cn("h-9 flex-1 text-xs", providers.length === 1 && "w-full flex-none")}
            disabled={disabled}
            key={provider.id}
            onClick={() => onSelect(provider)}
            type="button"
            variant="outline"
          >
            {pendingId === provider.id ? "正在跳转到企业登录…" : provider.label}
          </Button>
        ))}
      </div>
    </>
  );
}
