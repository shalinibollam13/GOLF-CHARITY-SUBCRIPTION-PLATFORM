import { Header } from "@/components/marketing/header";
import { AuthForm } from "@/components/dashboard/auth-form";

export default function SignupPage() {
  return (
    <>
      <Header />
      <div className="shell section">
        <AuthForm mode="signup" />
      </div>
    </>
  );
}
