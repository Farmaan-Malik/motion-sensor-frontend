import type { Activity } from "../constants/activities";
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "./config";

/** Mirrors the server's AccelerationReading model. */
export type AccelerationReading = {
  x: number;
  y: number;
  z: number;
  timestamp: number;
};

/** Mirrors the server's MotionRecording model. */
export type MotionRecording = {
  activity: Activity;
  device: string;
  sampling_frequency: number;
  readings: AccelerationReading[];
};

export type PostReadingsResponse = {
  message: string;
  data: { recording_id: string | number };
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** FastAPI returns {detail: string} for HTTPException and {detail: [...]} for 422. */
function readErrorDetail(body: unknown, status: number): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) =>
          item && typeof item === "object" && "msg" in item
            ? String((item as { msg: unknown }).msg)
            : null
        )
        .filter(Boolean);
      if (messages.length) return messages.join("; ");
    }
  }
  return `Request failed with status ${status}`;
}

export async function postMotionRecording(
  recording: MotionRecording
): Promise<PostReadingsResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/motion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(recording),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("Upload timed out", 0);
    }
    throw new ApiError(`Cannot reach ${API_BASE_URL}`, 0);
  } finally {
    clearTimeout(timeout);
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(readErrorDetail(body, response.status), response.status);
  }

  return body as PostReadingsResponse;
}
