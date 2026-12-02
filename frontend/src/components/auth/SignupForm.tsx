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

type Errors = Partial<Record<"name" | "email" | "password" | "terms" | "form", string>>;

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Please enter a valid email address.";
    if (password.length < 8 || !/\d/.test(password)) next.password = "Use at least 8 characters, including a number.";
    if (!terms) next.terms = "Please accept the Terms of Service and Privacy Policy.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await api.signup({ full_name: name, email, password, accept_terms: terms, newsletter_opt_in: newsletter });
      router.push("/onboarding");
    } catch (err) {
      const f = err instanceof ApiError ? err.fields : {};
      setErrors({
        name: f.full_name,
        email: f.email,
        password: f.password,
        terms: f.accept_terms,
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
          id="full-name"
          label="Full name"
          placeholder="Ananya Mehta"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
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
          placeholder="Create a password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="Use at least 8 characters, including a number."
        />
        <div className="space-y-3">
          <Checkbox id="terms" checked={terms} onChange={setTerms}>
            I agree to the{" "}
            <Link href="/terms" className="underline-offset-2 hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline-offset-2 hover:underline">
              Privacy Policy
            </Link>
            . My wardrobe will be private.
          </Checkbox>
          {errors.terms && <p className="text-[11px] text-red-500">{errors.terms}</p>}
          <Checkbox id="newsletter" checked={newsletter} onChange={setNewsletter}>
            Send me occasional style inspiration (optional).
          </Checkbox>
        </div>
        <SubmitButton loading={loading}>
          <ArrowRight className="h-4 w-4" aria-hidden /> {loading ? "Creating…" : "Create My Wardrobe"}
        </SubmitButton>
      </form>
      <PrivacyNote />
    </>
  );
}
