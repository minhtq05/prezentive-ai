import { Button } from "@/components/ui/button";
import { GalleryVerticalEnd } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

export default function HomeButton() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="aspect-square" variant="ghost">
          <GalleryVerticalEnd />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuLabel>Project</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>Modify Metadata</DropdownMenuItem>
          <DropdownMenuItem>Modify Orientation</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Platform</DropdownMenuLabel>
        <DropdownMenuGroup>
          <Link href="/projects">
            <DropdownMenuItem>Back to Projects</DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
