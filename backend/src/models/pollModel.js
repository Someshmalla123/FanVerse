import pool from "../config/db.js";

export async function createPollsTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS polls (
      poll_id SERIAL PRIMARY KEY,
      group_id INTEGER NOT NULL REFERENCES fan_groups(group_id) ON DELETE CASCADE,
      created_by INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      question VARCHAR(300) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      end_date TIMESTAMP DEFAULT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'closed'))
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS poll_options (
      option_id SERIAL PRIMARY KEY,
      poll_id INTEGER NOT NULL REFERENCES polls(poll_id) ON DELETE CASCADE,
      option_text VARCHAR(200) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS poll_votes (
      vote_id SERIAL PRIMARY KEY,
      poll_id INTEGER NOT NULL REFERENCES polls(poll_id) ON DELETE CASCADE,
      option_id INTEGER NOT NULL REFERENCES poll_options(option_id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      voted_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (poll_id, user_id)
    )
  `);
}

async function attachOptionsToPolls(polls, viewerId = null) {
  if (polls.length === 0) return [];
  const pollIds = polls.map((p) => p.poll_id);

  const optionsRes = await pool.query(
    `SELECT
      po.option_id,
      po.poll_id,
      po.option_text,
      COUNT(pv.vote_id)::INT AS vote_count
    FROM poll_options po
    LEFT JOIN poll_votes pv ON pv.option_id = po.option_id
    WHERE po.poll_id = ANY($1)
    GROUP BY po.option_id
    ORDER BY po.option_id ASC`,
    [pollIds],
  );

  let userVotesMap = new Map();
  if (viewerId) {
    const votesRes = await pool.query(
      "SELECT poll_id, option_id FROM poll_votes WHERE poll_id = ANY($1) AND user_id = $2",
      [pollIds, viewerId],
    );
    for (const row of votesRes.rows) {
      userVotesMap.set(row.poll_id, row.option_id);
    }
  }

  const optionsByPoll = new Map();
  for (const opt of optionsRes.rows) {
    if (!optionsByPoll.has(opt.poll_id)) {
      optionsByPoll.set(opt.poll_id, []);
    }
    optionsByPoll.get(opt.poll_id).push(opt);
  }

  return polls.map((poll) => {
    const options = optionsByPoll.get(poll.poll_id) || [];
    const total_votes = options.reduce((sum, o) => sum + o.vote_count, 0);
    return {
      ...poll,
      total_votes,
      user_voted_option_id: userVotesMap.get(poll.poll_id) ?? null,
      options: options.map((o) => ({
        ...o,
        percentage:
          total_votes > 0 ? Math.round((o.vote_count / total_votes) * 100) : 0,
      })),
    };
  });
}

export async function findPolls({
  groupId,
  status,
  viewerId = null,
  limit = 20,
  offset = 0,
} = {}) {
  const conditions = [];
  const params = [];

  if (groupId) {
    params.push(groupId);
    conditions.push(`p.group_id = $${params.length}`);
  }
  if (status && status !== "all") {
    params.push(status);
    conditions.push(`p.status = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  params.push(limit, offset);

  const result = await pool.query(
    `SELECT
      p.*,
      fg.group_name,
      fg.owner_id AS group_owner_id,
      u.username AS creator_username
    FROM polls p
    JOIN fan_groups fg ON fg.group_id = p.group_id
    JOIN users u ON u.user_id = p.created_by
    ${whereClause}
    ORDER BY p.created_at DESC
    LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return attachOptionsToPolls(result.rows, viewerId);
}

export async function findPollById(pollId, viewerId = null) {
  const result = await pool.query(
    `SELECT
      p.*,
      fg.group_name,
      fg.owner_id AS group_owner_id,
      u.username AS creator_username
    FROM polls p
    JOIN fan_groups fg ON fg.group_id = p.group_id
    JOIN users u ON u.user_id = p.created_by
    WHERE p.poll_id = $1`,
    [pollId],
  );
  if (result.rowCount === 0) return null;
  const enriched = await attachOptionsToPolls(result.rows, viewerId);
  return enriched[0];
}

export async function createPoll({
  groupId,
  createdBy,
  question,
  endDate = null,
  options,
}) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const pollRes = await client.query(
      `INSERT INTO polls (group_id, created_by, question, end_date)
       VALUES ($1, $2, $3, $4)
       RETURNING poll_id`,
      [groupId, createdBy, question, endDate],
    );
    const pollId = pollRes.rows[0].poll_id;

    for (const optionText of options) {
      await client.query(
        "INSERT INTO poll_options (poll_id, option_text) VALUES ($1, $2)",
        [pollId, optionText.trim()],
      );
    }

    await client.query("COMMIT");
    return findPollById(pollId, createdBy);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function findPollOption(pollId, optionId) {
  const result = await pool.query(
    "SELECT * FROM poll_options WHERE poll_id = $1 AND option_id = $2",
    [pollId, optionId],
  );
  return result.rows[0];
}

export async function castVote({ pollId, optionId, userId }) {
  const result = await pool.query(
    `INSERT INTO poll_votes (poll_id, option_id, user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (poll_id, user_id) DO NOTHING
     RETURNING *`,
    [pollId, optionId, userId],
  );
  return { vote: result.rows[0], created: result.rowCount > 0 };
}

export async function closePoll(pollId) {
  await pool.query("UPDATE polls SET status = 'closed' WHERE poll_id = $1", [
    pollId,
  ]);
  return findPollById(pollId);
}
