import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { createUser, findByEmail } from "../models/userModel.js";
import { createGroup, findGroupByName } from "../models/fanGroupModel.js";
import { joinGroup } from "../models/groupMemberModel.js";
import { addFavorite } from "../models/favoriteModel.js";
import { createPost } from "../models/postModel.js";
import { createComment } from "../models/commentModel.js";
import { createPoll } from "../models/pollModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

async function getOrCreateUser({ username, email, password, fullName, roleName }) {
  const existing = await findByEmail(email);
  if (existing) return existing;
  const passwordHash = await bcrypt.hash(password, 10);
  return createUser({ username, email, passwordHash, fullName, roleName });
}

async function seed() {
  try {
    await initDb();

    const admin = await getOrCreateUser({
      username: "admin",
      email: "admin@fanverse.app",
      password: "Password123!",
      fullName: "Fanverse Admin",
      roleName: "admin",
    });

    const kenji = await getOrCreateUser({
      username: "kenjisato",
      email: "kenji@fanverse.app",
      password: "Password123!",
      fullName: "Kenji Sato",
      roleName: "group_owner",
    });

    const aria = await getOrCreateUser({
      username: "ariavale",
      email: "aria@fanverse.app",
      password: "Password123!",
      fullName: "Aria Vale",
      roleName: "user",
    });

    const mira = await getOrCreateUser({
      username: "miraokafor",
      email: "mira@fanverse.app",
      password: "Password123!",
      fullName: "Mira Okafor",
      roleName: "group_owner",
    });

    const sampleGroups = [
      {
        groupName: "Stellar Saga",
        description:
          "Official fan hub for Stellar Saga episodes, lore theories, season teasers, and watch parties.",
        category: "Anime",
        ownerId: mira.user_id,
      },
      {
        groupName: "Neon Ronin",
        description:
          "Cyberpunk action community sharing fan art, character reveals, and spin-off discussions.",
        category: "Gaming",
        ownerId: kenji.user_id,
      },
      {
        groupName: "Crimson Court",
        description:
          "Deep dives, chapter theories, and fan creations for the Crimson Court universe.",
        category: "Film",
        ownerId: mira.user_id,
      },
      {
        groupName: "Midnight Orchestra",
        description:
          "Listeners and fans uniting around live sessions, album breakdowns, and tour dates.",
        category: "Music",
        ownerId: kenji.user_id,
      },
    ];

    const groups = [];
    for (const g of sampleGroups) {
      let group = await findGroupByName(g.groupName);
      if (!group) {
        group = await createGroup(g);
        await joinGroup(g.ownerId, group.group_id);
      }
      groups.push(group);
    }

    const stellarSaga = groups[0];
    const neonRonin = groups[1];

    await joinGroup(aria.user_id, stellarSaga.group_id);
    await joinGroup(aria.user_id, neonRonin.group_id);
    await addFavorite(aria.user_id, stellarSaga.group_id);

    const existingPostsRes = await pool.query("SELECT COUNT(*)::INT AS count FROM posts");
    if (existingPostsRes.rows[0].count === 0) {
      const post1 = await createPost({
        userId: kenji.user_id,
        groupId: neonRonin.group_id,
        title: "New Character Reveal Fan Art",
        content:
          "Drew the new character reveal in my style. Full process thread below, feedback welcome!",
        status: "approved",
      });

      await createComment({
        postId: post1.post_id,
        userId: aria.user_id,
        commentText: "The neon lighting on the visor looks incredible!",
      });

      await createPost({
        userId: aria.user_id,
        groupId: stellarSaga.group_id,
        title: "Season 3 Teaser Meetup",
        content: "Calling a season 3 teaser watch party at the next convention. Who is with me?",
        status: "approved",
      });
    }

    const existingPollsRes = await pool.query("SELECT COUNT(*)::INT AS count FROM polls");
    if (existingPollsRes.rows[0].count === 0) {
      await createPoll({
        groupId: stellarSaga.group_id,
        createdBy: mira.user_id,
        question: "Best arc in Stellar Saga?",
        options: ["Nebula Fall", "Eclipse Gate", "Starlight Uprising"],
      });

      await createPoll({
        groupId: neonRonin.group_id,
        createdBy: kenji.user_id,
        question: "Next Neon Ronin spin-off?",
        options: ["Kuro Origins", "Sector 9 Chronicles", "Cyber Dojo"],
      });
    }

    await awardPointsAndCheckBadges(aria.user_id, 20);
    await awardPointsAndCheckBadges(kenji.user_id, 25);
    await awardPointsAndCheckBadges(mira.user_id, 25);

    console.log("Fanverse sample data seeded successfully.");
    console.log("Demo accounts (password: Password123!):");
    console.log(` - Admin:       ${admin.email}`);
    console.log(` - Group Owner: ${kenji.email}`);
    console.log(` - Fan User:    ${aria.email}`);
  } finally {
    await pool.end();
  }
}

seed();
