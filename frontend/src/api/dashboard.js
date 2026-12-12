import { apiRequest } from "./client.js";

export function listPostsRequest(params = {}) {
  const search = new URLSearchParams();
  if (params.groupId) search.set("groupId", params.groupId);
  if (params.q) search.set("q", params.q);
  if (params.feed) search.set("feed", params.feed);
  const query = search.toString();
  return apiRequest(`/posts${query ? `?${query}` : ""}`);
}

export function createPostRequest(payload) {
  return apiRequest("/posts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function addCommentRequest(postId, comment_text) {
  return apiRequest(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ comment_text }),
  });
}

export function listFavoritesRequest() {
  return apiRequest("/favorites");
}

export function listPollsRequest() {
  return apiRequest("/polls?status=open");
}

export function votePollRequest(pollId, option_id) {
  return apiRequest(`/polls/${pollId}/vote`, {
    method: "POST",
    body: JSON.stringify({ option_id }),
  });
}

export function getMyBadgesRequest() {
  return apiRequest("/badges/me");
}

export function listNotificationsRequest() {
  return apiRequest("/notifications");
}
