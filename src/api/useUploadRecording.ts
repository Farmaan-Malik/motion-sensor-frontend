import { useMutation } from "@tanstack/react-query";
import type { MotionRecording, PostReadingsResponse } from "./motion";
import { postMotionRecording } from "./motion";

export function useUploadRecording() {
  return useMutation<PostReadingsResponse, Error, MotionRecording>({
    mutationKey: ["motion", "upload"],
    mutationFn: postMotionRecording,
    // No automatic retry: the request stores a recording, so a retry after a
    // lost response would create a duplicate. The UI offers a manual retry.
    retry: 0,
  });
}
