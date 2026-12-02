import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";
import { images } from "@/lib/images";

export const metadata: Metadata = { title: "Sign up — Wardrobee" };

export default function SignupPage() {
  return (
    <AuthLayout
      image={images.authSignup}
      imageAlt="Neutral clothes hanging on a wooden rail in a sunlit room"
      switchPrompt="Already part of Wardrobee?"
      switchLabel="Log in"
      switchHref="/login"
      title="Your style starts here."
      subtitle="Make room for a more effortless everyday. Create your private wardrobe."
    >
      <SignupForm />
    </AuthLayout>
  );
}
