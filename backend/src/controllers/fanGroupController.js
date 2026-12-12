import { AppError } from "../utils/AppError.js";
import { validateFanGroup } from "../utils/validator.js";
import {
  findAllGroups,
  findGroupById,
  findGroupByName,
  createGroup,
  updateGroup,
  deleteGroup,
  countActiveOwnedGroups,
} from "../models/fanGroupModel.js";
import {
  joinGroup,
  leaveGroup,
  findMembership,
  getGroupMembers,
  updateMembershipStatus,
} from "../models/groupMemberModel.js";
import { updateUserRole } from "../models/userModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

function parseId(raw, label = "ID") {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

export async function listGroups(req, res) {
  const { q, category, sort, limit, offset } = req.query;
  const groups = await findAllGroups({
    q,
    category,
    sort,
    viewerId: req.userId ?? null,
    limit: limit ? Math.min(Number(limit), 100) : 20,
    offset: offset ? Math.max(Number(offset), 0) : 0,
  });
  res.json({ groups });
}

export async function getGroup(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId, req.userId ?? null);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }
  res.json({ group });
}

export async function createFanGroup(req, res) {
  const error = validateFanGroup(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const groupName = req.body.group_name.trim();
  const existing = await findGroupByName(groupName);
  if (existing) {
    throw new AppError("A fan group with this name already exists", 409);
  }

  const group = await createGroup({
    groupName,
    description: req.body.description.trim(),
    category: req.body.category,
    coverImage: req.body.cover_image ?? null,
    ownerId: req.userId,
  });

  await joinGroup(req.userId, group.group_id);

  // Proposal rule: Users can create a page and shift to become group_owner at any time
  let updatedRole = req.userRole;
  if (req.userRole === "user") {
    await updateUserRole(req.userId, "group_owner");
    updatedRole = "group_owner";
  }

  const earnedBadges = await awardPointsAndCheckBadges(req.userId, 25);
  const fullGroup = await findGroupById(group.group_id, req.userId);

  res.status(201).json({
    message: "Fan group created successfully",
    group: fullGroup,
    role: updatedRole,
    earned_badges: earnedBadges,
  });
}

export async function updateFanGroup(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }

  if (req.userRole !== "admin" && group.owner_id !== req.userId) {
    throw new AppError("Only the group owner or an admin can edit this fan group", 403);
  }

  const error = validateFanGroup(req.body, { partial: true });
  if (error) {
    throw new AppError(error, 400);
  }

  const updates = {};
  if (req.body.group_name !== undefined) {
    const trimmedName = req.body.group_name.trim();
    const existing = await findGroupByName(trimmedName);
    if (existing && existing.group_id !== groupId) {
      throw new AppError("A fan group with this name already exists", 409);
    }
    updates.group_name = trimmedName;
  }
  if (req.body.description !== undefined) {
    updates.description = req.body.description.trim();
  }
  if (req.body.category !== undefined) {
    updates.category = req.body.category;
  }
  if (req.body.cover_image !== undefined) {
    updates.cover_image = req.body.cover_image;
  }

  const updated = await updateGroup(groupId, updates);
  res.json({ message: "Fan group updated", group: updated });
}

export async function removeFanGroup(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }

  if (req.userRole !== "admin" && group.owner_id !== req.userId) {
    throw new AppError("Only the group owner or an admin can remove this fan group", 403);
  }

  await deleteGroup(groupId);

  // If a group_owner no longer owns any active groups, shift role back to user
  if (group.owner_id === req.userId && req.userRole === "group_owner") {
    const remaining = await countActiveOwnedGroups(req.userId);
    if (remaining === 0) {
      await updateUserRole(req.userId, "user");
    }
  }

  res.json({ message: "Fan group removed" });
}

export async function joinFanGroup(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId);
  if (!group || group.status !== "active") {
    throw new AppError("Fan group not found", 404);
  }

  const existing = await findMembership(req.userId, groupId);
  if (existing?.status === "banned") {
    throw new AppError("You are banned from this fan group", 403);
  }
  if (existing?.status === "active") {
    return res.json({ message: "Already a member of this fan group", membership: existing });
  }

  const { membership, created } = await joinGroup(req.userId, groupId);
  const earnedBadges = created
    ? await awardPointsAndCheckBadges(req.userId, 10)
    : [];

  res.status(201).json({
    message: "Joined fan group",
    membership,
    earned_badges: earnedBadges,
  });
}

export async function leaveFanGroup(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }
  if (group.owner_id === req.userId) {
    throw new AppError("Group owner cannot leave their own group", 400);
  }

  const removed = await leaveGroup(req.userId, groupId);
  if (!removed) {
    throw new AppError("You are not a member of this fan group", 404);
  }

  res.json({ message: "Left fan group" });
}

export async function listGroupMembers(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }

  const members = await getGroupMembers(groupId);
  res.json({ members });
}

export async function moderateGroupMember(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const targetUserId = parseId(req.params.userId, "user ID");
  const { status } = req.body ?? {};

  if (!["active", "banned"].includes(status)) {
    throw new AppError("Status must be 'active' or 'banned'", 400);
  }

  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }

  if (req.userRole !== "admin" && group.owner_id !== req.userId) {
    throw new AppError("Only the group owner or admin can manage members", 403);
  }

  if (targetUserId === group.owner_id) {
    throw new AppError("Cannot change the group owner's membership status", 400);
  }

  const updated = await updateMembershipStatus(targetUserId, groupId, status);
  if (!updated) {
    throw new AppError("Membership not found", 404);
  }

  res.json({ message: `Member status updated to ${status}`, membership: updated });
}
