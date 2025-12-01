// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";

import { CreateNewProjectForm } from "@/components/features/create-new-project/components/form";

const CreateNewProjectPage = () => {
  return (
    <div className="size-full relative flex flex-col p-8">
      <CreateNewProjectForm />
    </div>
  );
};

export default CreateNewProjectPage;
