import { ensureDatabase, testConnection } from "./db.js";
import { createRolesTable, seedRoles } from "../models/roleModel.js";
import { createUsersTable } from "../models/userModel.js";
import { createFanGroupsTable } from "../models/fanGroupModel.js";
import { createGroupMembersTable } from "../models/groupMemberModel.js";
import { createFavoritesTable } from "../models/favoriteModel.js";
import { createPostsTable } from "../models/postModel.js";
import { createCommentsTable } from "../models/commentModel.js";
import { createPollsTables } from "../models/pollModel.js";
import { createNotificationsTable } from "../models/notificationModel.js";
import { createReportsTable } from "../models/reportModel.js";
import { createBadgesTables, seedBadges } from "../models/badgeModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();

  await createRolesTable();
  await seedRoles();

  await createUsersTable();
  await createFanGroupsTable();
  await createGroupMembersTable();
  await createFavoritesTable();
  await createPostsTable();
  await createCommentsTable();
  await createPollsTables();
  await createNotificationsTable();
  await createReportsTable();
  await createBadgesTables();
  await seedBadges();
}
