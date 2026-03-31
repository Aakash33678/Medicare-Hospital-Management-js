import ReceptionistLoginForm from "@/components/receptionist/receptionist-login-form";

export const metadata = {
  title: "Receptionist Login",
};

export default function Page() {
  return (
    <div className="flex justify-center h-full bg-background">
      <div className="w-full max-w-md p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-semibold mb-10 text-center">Receptionist Login</h1>
        <ReceptionistLoginForm />
      </div>
    </div>
  );
}
