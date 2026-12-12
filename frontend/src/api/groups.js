import { apiRequest } from "./client.js";

export function listGroupsRequest(params = {}) {
  const search = new URLSearchParams();
  if (params.category && params.category !== "All") {
    search.set("category", params.category);
  }
  if (params.q) {
    search.set("q", params.q);
  }
  const query = search.toString();
  return apiRequest(`/groups${query ? `?${query}` : ""}`);
}

export function joinGroupRequest(groupId) {
  return apiRequest(`/groups/${groupId}/join`, { method: "POST" });
}

export function leaveGroupRequest(groupId) {
  return apiRequest(`/groups/${groupId}/leave`, { method: "DELETE" });
}
