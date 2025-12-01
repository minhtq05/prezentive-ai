import RegisterPage from "@/components/features/register/register-page";
import auth from "@video/auth/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const Register = async () => {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (session) {
    redirect("/home");
  }

  return <RegisterPage />;
};

export default Register;
