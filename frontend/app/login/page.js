// frontend/app/login/page.js
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-56px)] px-4">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}
