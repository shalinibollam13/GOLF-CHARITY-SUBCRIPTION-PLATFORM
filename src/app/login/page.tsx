import { Header } from "@/components/marketing/header";
import { AuthForm } from "@/components/dashboard/auth-form";

export default function LoginPage() {
  return (
    <>
      <Header />
      <div className="shell section">
        <AuthForm mode="login" />
      </div>
    </>
  );
}
