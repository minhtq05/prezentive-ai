import { GalleryVerticalEnd } from "lucide-react";
import Link from "next/link";
import { SignInForm } from "./form";

const SignInPage = () => {
  return (
    <div className="bg-primary flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6 items-center">
        <Link href="/">
          <p className="text-white text-xl font-bold whitespace-nowrap flex gap-2">
            <GalleryVerticalEnd /> Prezentive AI
          </p>
        </Link>
        <SignInForm />
      </div>
    </div>
  );
};

export default SignInPage;
