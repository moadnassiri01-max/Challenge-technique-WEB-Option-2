import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { Testimonials } from "./testimonials";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-12">
        <LoginForm />
      </div>
      <div className="hidden p-4 lg:block">
        <Testimonials />
      </div>
    </main>
  );
}
