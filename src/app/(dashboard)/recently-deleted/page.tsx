"use client";

import { ProjectCard } from "@/components/features/projects/project-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { projectsApi } from "@/lib/api/projects-api";
import useSWR from "swr";

const RecentlyDeletedPage = () => {
  const { data, error, isLoading } = useSWR(
    "/projects",
    projectsApi.fetchProjects
  );

  const projects = data?.filter((project) => project.deletedAt !== null) || [];

  return (
    <div className="p-6 flex flex-col gap-6">
      <h2>Recently Deleted</h2>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-6">
          <h3>Projects</h3>
          {error && <div>Error loading deleted projects.</div>}

          {isLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="h-[200px]">
                  <CardHeader>
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-3 w-full mb-2" />
                    <Skeleton className="h-3 w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!isLoading && !error && data && projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2">
              <p>Nothing's here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
        <Separator orientation="horizontal" />
        <div>
          <h3>Media</h3>
          <div className="flex flex-col items-center justify-center gap-2">
            <p>Nothing's here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentlyDeletedPage;
