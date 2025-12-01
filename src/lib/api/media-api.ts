import { mediaApiClient } from "./clients-api";

export const mediaApi = {
  async uploadMedia(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await mediaApiClient.post<{ id: string }>("/media", formData);
    return res.data.id;
  },

  async deleteMedia(filenames: string[]): Promise<void> {
    await mediaApiClient.delete("/media/", { data: filenames });
  },

  retrieveMediaUrl(id: string): string {
    return `${process.env.NEXT_PUBLIC_API_URL}/media/${id}`;
  },
};
