const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export const ALLOWED_CATEGORIES = [
  "Anime",
  "Music",
  "Gaming",
  "Film",
  "Sports",
  "Books",
  "Other",
];

export function validateRegister(body) {
  const { full_name, name, username, email, password } = body ?? {};
  const displayName = full_name ?? name;

  if (
    typeof displayName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Full name, email, and password are required";
  }

  if (displayName.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }

  if (username !== undefined) {
    if (typeof username !== "string" || !USERNAME_REGEX.test(username.trim())) {
      return "Username must be 3-30 characters and contain only letters, numbers, and underscores";
    }
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }

  return null;
}

export function validateLogin(body) {
  const { email, username, identifier, password } = body ?? {};
  const loginId = identifier ?? email ?? username;

  if (
    typeof loginId !== "string" ||
    typeof password !== "string" ||
    !loginId.trim() ||
    !password
  ) {
    return "Email or username and password are required";
  }

  return null;
}

export function validateFanGroup(body, { partial = false } = {}) {
  const { group_name, description, category } = body ?? {};

  if (!partial || group_name !== undefined) {
    if (typeof group_name !== "string" || group_name.trim().length < 2) {
      return "Group name must be at least 2 characters";
    }
    if (group_name.trim().length > 120) {
      return "Group name must be at most 120 characters";
    }
  }

  if (!partial || description !== undefined) {
    if (typeof description !== "string" || description.trim().length < 10) {
      return "Description must be at least 10 characters";
    }
  }

  if (!partial || category !== undefined) {
    if (typeof category !== "string" || !ALLOWED_CATEGORIES.includes(category)) {
      return `Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`;
    }
  }

  return null;
}

export function validatePost(body) {
  const { group_id, title, content } = body ?? {};
  const parsedGroupId = Number(group_id);

  if (!Number.isInteger(parsedGroupId) || parsedGroupId <= 0) {
    return "Valid group_id is required";
  }
  if (typeof title !== "string" || title.trim().length < 2) {
    return "Post title must be at least 2 characters";
  }
  if (title.trim().length > 200) {
    return "Post title must be at most 200 characters";
  }
  if (typeof content !== "string" || content.trim().length < 1) {
    return "Post content is required";
  }
  return null;
}

export function validateComment(body) {
  const { comment_text } = body ?? {};
  if (typeof comment_text !== "string" || comment_text.trim().length < 1) {
    return "Comment text is required";
  }
  if (comment_text.trim().length > 2000) {
    return "Comment must be at most 2000 characters";
  }
  return null;
}

export function validatePoll(body) {
  const { group_id, question, options, end_date } = body ?? {};
  const parsedGroupId = Number(group_id);

  if (!Number.isInteger(parsedGroupId) || parsedGroupId <= 0) {
    return "Valid group_id is required";
  }
  if (typeof question !== "string" || question.trim().length < 3) {
    return "Poll question must be at least 3 characters";
  }
  if (!Array.isArray(options) || options.length < 2 || options.length > 10) {
    return "Poll must include between 2 and 10 options";
  }
  for (const opt of options) {
    if (typeof opt !== "string" || !opt.trim()) {
      return "Each poll option must be a non-empty string";
    }
  }
  if (end_date !== undefined && end_date !== null) {
    const parsedDate = new Date(end_date);
    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid end_date";
    }
  }
  return null;
}

export function validateReport(body) {
  const { post_id, comment_id, reason } = body ?? {};
  if (!post_id && !comment_id) {
    return "Either post_id or comment_id is required";
  }
  if (post_id !== undefined && post_id !== null && (!Number.isInteger(Number(post_id)) || Number(post_id) <= 0)) {
    return "Invalid post_id";
  }
  if (comment_id !== undefined && comment_id !== null && (!Number.isInteger(Number(comment_id)) || Number(comment_id) <= 0)) {
    return "Invalid comment_id";
  }
  if (typeof reason !== "string" || reason.trim().length < 3) {
    return "Report reason must be at least 3 characters";
  }
  return null;
}
