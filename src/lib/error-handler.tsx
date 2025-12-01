import { toast } from "sonner";

// For directly executing async functions with error handling
const executeWithErrorHandler = async (
  fn: () => Promise<void>,
  finallyFn?: () => Promise<void>,
  message?: string
): Promise<void> => {
  try {
    await fn();
  } catch (error) {
    // await catchFn?.();
    console.error("An error occurred:", error);
    toast.error(
      message || "An unexpected error occurred. Please try again later."
    );
  } finally {
    await finallyFn?.();
  }
};

export default executeWithErrorHandler;
