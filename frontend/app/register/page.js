// frontend/app/register/page.js
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-56px)] px-4">
      <div className="w-full max-w-lg">
        <RegisterForm />
      </div>
    </div>
  );
}
