"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-2 block text-[11px] text-muted">
          البريد الإلكتروني
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          dir="ltr"
          placeholder="you@example.com"
          className="input-soft text-left"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-[11px] text-muted">
          كلمة المرور
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            dir="ltr"
            placeholder="••••••••"
            className="input-soft pl-12 text-left"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-blush/30 hover:text-ink"
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-[#D8B4B4] bg-[#FBEDED] px-3 py-2.5 text-[11.5px] leading-6 text-[#8F4D4D]"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} className="w-full">
        <LogIn className="size-4" />
        دخول لوحة المالك
      </Button>

      <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[10px] leading-5 text-muted/80">
        <LockKeyhole className="size-3" />
        مساحة خاصة — لا يوجد تسجيل عام.
      </p>
    </form>
  );
}
