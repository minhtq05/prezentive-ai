"use client";

import { ProjectCard } from "@/components/features/projects/project-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { projectsApi } from "@/lib/api/api";
import { Plus } from "lucide-react";
import Link from "next/link";
import useSWR from "swr";

const Projects = () => {
  const { data, error, isLoading } = useSWR(
    "/projects",
    projectsApi.fetchProjects
  );

  const projects = [
    ...(data?.filter((project) => project.deletedAt === null) || []).sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    ),
  ];

  return (
    <div className="p-8 flex flex-col gap-4">
      <h2>Projects</h2>

      {error && <div>Error loading projects.</div>}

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

      {!isLoading && !error && data && (
        <>
          <p className="text-muted-foreground">
            Manage and organize your projects ({projects.length} total)
          </p>
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2">
              <h3 className="text-lg font-semibold">No projects yet</h3>
              <p className="text-muted-foreground">
                Get started by creating your first video project.
              </p>
              <Link href="/projects/create-new-project">
                <Button>
                  <Plus />
                  Create Project
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Projects;
