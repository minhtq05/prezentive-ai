"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { projectsApi } from "@/lib/api/projects-api";
import { formatDate } from "@/lib/date";
import { Project } from "@/types/projects-types";
import {
  ArchiveRestore,
  Calendar,
  MoreVertical,
  Share,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import useSWR from "swr";

export function ProjectCard({ project }: { project: Project }) {
  const { data, mutate } = useSWR<Project[]>(
    "/projects",
    projectsApi.fetchProjects
  );

  const handleDeleteProject = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      mutate(
        data &&
          data.map((project) =>
            project.id === id ? { ...project, deletedAt: new Date() } : project
          )
      );
      await projectsApi.deleteProject(id);
      mutate();
    }
  };

  const handleRestoreProject = async (id: string) => {
    if (confirm("Are you sure you want to restore this project?")) {
      mutate(
        data &&
          data.map((project) =>
            project.id === id ? { ...project, deletedAt: null } : project
          )
      );
      await projectsApi.restoreProject(id);
      mutate();
    }
  };

  return (
    <>
      <Link href={`/editor/${project.id}`}>
        <Card className="hover:shadow-md transition-shadow cursor-pointer shadow-none gap-2 rounded-md">
          <CardHeader className="">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <CardTitle className="font-semibold truncate">
                  {project.title}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {project.isTemplate && (
                    <Badge variant="default" className="text-xs">
                      Template
                    </Badge>
                  )}
                </div>
              </div>
              {project.deletedAt !== null ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRestoreProject(project.id);
                  }}
                >
                  <ArchiveRestore />
                </Button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="text-muted-foreground"
                    >
                      <MoreVertical />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Share />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProject(project.id);
                      }}
                    >
                      <Trash2 />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <CardDescription className="line-clamp-2">
              {project.description || "No description provided"}
            </CardDescription>
            <div className="flex items-center text-xs text-muted-foreground gap-1">
              <Calendar className="size-3" />
              Updated {formatDate(project.updatedAt)}
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>v{project.revisionCount}</span>
              <span>Last accessed {formatDate(project.lastAccessedAt)}</span>
            </div>
          </CardContent>
        </Card>
      </Link>
    </>
  );
}
