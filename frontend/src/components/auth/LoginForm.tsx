"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import {
  Checkbox,
  Field,
  FormError,
  GoogleButton,
  OrDivider,
  PasswordField,
  PrivacyNote,
  SubmitButton,
} from "./FormParts";

type Errors = Partial<Record<"email" | "password" | "form", string>>;

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Please enter a valid email address.";
    if (!password) next.password = "Please enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await api.login({ email, password, remember_me: remember });
      const prefs = await api.getPreferences();
      router.push(prefs.completed_at ? "/dashboard" : "/onboarding");
    } catch (err) {
      const f = err instanceof ApiError ? err.fields : {};
      setErrors({
        email: f.email,
        password: f.password,
        form: err instanceof Error ? err.message : "Something went wrong.",
      });
      setLoading(false);
    }
  };

  return (
    <>
      <GoogleButton />
      <OrDivider />
      <form onSubmit={onSubmit} noValidate>
        <FormError message={errors.form} />
        <Field
          id="email"
          label="Email address"
          type="email"
          placeholder="ananya.mehta@email.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <PasswordField
          id="password"
          label="Password"
          placeholder="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="flex items-center justify-between">
          <Checkbox id="remember" checked={remember} onChange={setRemember}>
            Remember me
          </Checkbox>
          <Link href="/forgot-password" className="text-xs text-rose transition-colors hover:text-rose-dark">
            Forgot password?
          </Link>
        </div>
        <SubmitButton loading={loading}>
          <ArrowRight className="h-4 w-4" aria-hidden /> {loading ? "Logging in…" : "Log In"}
        </SubmitButton>
      </form>
      <PrivacyNote />
    </>
  );
}
