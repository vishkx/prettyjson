// Types for share service
export interface ShareableJson {
  id: string;
  json_data: string;
  created_at: string;
  expires_at?: string;
  is_public: boolean;
  access_count: number;
  title?: string;
}

export interface CreateShareableJsonRequest {
  json_data: string;
  expires_at?: string;
  title?: string;
}

/**
 * Create a shareable link for JSON data
 */
export async function createShareableLink(
  data: CreateShareableJsonRequest
): Promise<{ id: string; url: string }> {
  const response = await fetch("/api/share", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      json_data: data.json_data,
      expires_at: data.expires_at,
      title: data.title || "Shared JSON",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create shareable link");
  }

  const result = await response.json();
  const shareUrl = `${window.location.origin}?id=${result.id}`;

  return {
    id: result.id,
    url: shareUrl,
  };
}

/**
 * Retrieve shared JSON data by ID
 */
export async function getSharedJson(id: string): Promise<ShareableJson | null> {
  const response = await fetch(`/api/share?id=${encodeURIComponent(id)}`);

  if (!response.ok) {
    if (response.status === 404) {
      return null; // Not found or expired
    }
    const error = await response.json();
    throw new Error(error.error || "Failed to retrieve shared JSON");
  }

  return response.json();
}
