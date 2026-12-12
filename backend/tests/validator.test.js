import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validateRegister,
  validateLogin,
  validateFanGroup,
  validatePost,
  validateComment,
  validatePoll,
  validateReport,
} from "../src/utils/validator.js";

describe("Fanverse Validators", () => {
  it("validates user registration payload", () => {
    assert.equal(
      validateRegister({
        full_name: "Aria Vale",
        username: "ariavale",
        email: "aria@fanverse.app",
        password: "Password123!",
      }),
      null,
    );

    assert.match(
      validateRegister({
        full_name: "A",
        email: "aria@fanverse.app",
        password: "Password123!",
      }),
      /at least 2 characters/i,
    );

    assert.match(
      validateRegister({
        full_name: "Aria Vale",
        username: "bad username!",
        email: "aria@fanverse.app",
        password: "Password123!",
      }),
      /Username/i,
    );

    assert.match(
      validateRegister({
        full_name: "Aria Vale",
        email: "not-an-email",
        password: "Password123!",
      }),
      /Email/i,
    );

    assert.match(
      validateRegister({
        full_name: "Aria Vale",
        email: "aria@fanverse.app",
        password: "short",
      }),
      /8 characters/i,
    );
  });

  it("validates login with email, username, or identifier", () => {
    assert.equal(
      validateLogin({ email: "aria@fanverse.app", password: "Password123!" }),
      null,
    );
    assert.equal(
      validateLogin({ username: "ariavale", password: "Password123!" }),
      null,
    );
    assert.match(validateLogin({ password: "Password123!" }), /required/i);
  });

  it("validates fan group creation and partial updates", () => {
    assert.equal(
      validateFanGroup({
        group_name: "Stellar Saga",
        description: "Community for Stellar Saga fans and episode discussions.",
        category: "Anime",
      }),
      null,
    );

    assert.match(
      validateFanGroup({
        group_name: "Stellar Saga",
        description: "Community for Stellar Saga fans and episode discussions.",
        category: "InvalidCategory",
      }),
      /Category must be one of/i,
    );

    assert.equal(
      validateFanGroup({ category: "Gaming" }, { partial: true }),
      null,
    );
  });

  it("validates post, comment, poll, and report payloads", () => {
    assert.equal(
      validatePost({
        group_id: 1,
        title: "Season 3 Teaser",
        content: "Let us discuss the new trailer!",
      }),
      null,
    );
    assert.match(validatePost({ group_id: 0, title: "Hi", content: "x" }), /group_id/i);

    assert.equal(validateComment({ comment_text: "Awesome post!" }), null);
    assert.match(validateComment({ comment_text: "   " }), /required/i);

    assert.equal(
      validatePoll({
        group_id: 1,
        question: "Best arc in Stellar Saga?",
        options: ["Nebula Fall", "Eclipse Gate"],
      }),
      null,
    );
    assert.match(
      validatePoll({
        group_id: 1,
        question: "Best arc?",
        options: ["Only one"],
      }),
      /between 2 and 10/i,
    );

    assert.equal(validateReport({ post_id: 1, reason: "Spoiler without warning" }), null);
    assert.match(validateReport({ reason: "Spam" }), /post_id or comment_id/i);
  });
});
