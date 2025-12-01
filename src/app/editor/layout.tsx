import auth from "@video/auth/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const EditorLayout = async ({ children }: { children: React.ReactNode }) => {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect("/sign-in");
  }

  return children;
};

export default EditorLayout;
