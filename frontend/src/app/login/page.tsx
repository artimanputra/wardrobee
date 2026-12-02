import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";
import { images } from "@/lib/images";

export const metadata: Metadata = { title: "Log in — Wardrobee" };

export default function LoginPage() {
  return (
    <AuthLayout
      image={images.authLogin}
      imageAlt="Woman in an ivory shirt and cream trousers walking down a Parisian street"
      switchPrompt="New to Wardrobee?"
      switchLabel="Create an account"
      switchHref="/signup"
      title="Welcome back."
      subtitle="Your favourite pieces and fresh possibilities are waiting for you."
    >
      <LoginForm />
    </AuthLayout>
  );
}
