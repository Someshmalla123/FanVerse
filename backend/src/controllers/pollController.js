import { AppError } from "../utils/AppError.js";
import { validatePoll } from "../utils/validator.js";
import { findGroupById } from "../models/fanGroupModel.js";
import {
  findPolls,
  findPollById,
  createPoll,
  findPollOption,
  castVote,
  closePoll,
} from "../models/pollModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

function parseId(raw, label) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

export async function listPolls(req, res) {
  const { groupId, status, limit, offset } = req.query;
  const parsedGroupId = groupId ? parseId(groupId, "groupId") : null;

  const polls = await findPolls({
    groupId: parsedGroupId,
    status: status || "all",
    viewerId: req.userId ?? null,
    limit: limit ? Math.min(Number(limit), 100) : 20,
    offset: offset ? Math.max(Number(offset), 0) : 0,
  });

  res.json({ polls });
}

export async function getPoll(req, res) {
  const pollId = parseId(req.params.id, "poll ID");
  const poll = await findPollById(pollId, req.userId ?? null);
  if (!poll) {
    throw new AppError("Poll not found", 404);
  }
  res.json({ poll });
}

export async function createNewPoll(req, res) {
  const error = validatePoll(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const groupId = Number(req.body.group_id);
  const group = await findGroupById(groupId);
  if (!group || group.status !== "active") {
    throw new AppError("Fan group not found", 404);
  }

  if (req.userRole !== "admin" && group.owner_id !== req.userId) {
    throw new AppError("Only the group owner or an admin can create polls for this group", 403);
  }

  const poll = await createPoll({
    groupId,
    createdBy: req.userId,
    question: req.body.question.trim(),
    endDate: req.body.end_date ?? null,
    options: req.body.options,
  });

  res.status(201).json({ message: "Poll created", poll });
}

export async function voteOnPoll(req, res) {
  const pollId = parseId(req.params.id, "poll ID");
  const optionId = parseId(req.body?.option_id, "option_id");

  const poll = await findPollById(pollId, req.userId);
  if (!poll) {
    throw new AppError("Poll not found", 404);
  }
  if (poll.status !== "open") {
    throw new AppError("This poll is closed", 400);
  }
  if (poll.end_date && new Date(poll.end_date) < new Date()) {
    throw new AppError("This poll has expired", 400);
  }

  const option = await findPollOption(pollId, optionId);
  if (!option) {
    throw new AppError("Poll option not found for this poll", 404);
  }

  const { created } = await castVote({
    pollId,
    optionId,
    userId: req.userId,
  });

  if (!created) {
    throw new AppError("You have already voted in this poll", 409);
  }

  const earnedBadges = await awardPointsAndCheckBadges(req.userId, 10);
  const updatedPoll = await findPollById(pollId, req.userId);

  res.status(201).json({
    message: "Vote recorded",
    poll: updatedPoll,
    earned_badges: earnedBadges,
  });
}

export async function closeExistingPoll(req, res) {
  const pollId = parseId(req.params.id, "poll ID");
  const poll = await findPollById(pollId);
  if (!poll) {
    throw new AppError("Poll not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    poll.created_by !== req.userId &&
    poll.group_owner_id !== req.userId
  ) {
    throw new AppError("Only the group owner or an admin can close this poll", 403);
  }

  const closed = await closePoll(pollId);
  res.json({ message: "Poll closed", poll: closed });
}
