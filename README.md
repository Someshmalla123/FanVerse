# Fanverse: The Ultimate Fan Page (Backend)

Backend REST API for **Fanverse: The Ultimate Fan Page**, built with Node.js, Express 5, and PostgreSQL (`pg`).

## Features & Role-Based Access

- **Three Roles**:
  - `user`: Explore fan groups, join/follow communities, save favorites, submit posts (pending group owner approval), comment on posts, vote in polls, report content, and earn fan points & badges.
  - `group_owner`: Create, edit, and delete their own fan pages (any `user` can create a fan group and automatically shift to `group_owner`), approve/reject pending posts in their groups, moderate group members, and create/close polls.
  - `admin`: Manage all users (roles, active/suspended status), manage fan groups, moderate posts/reports across the platform, and view dashboard analytics.

## Database Schema (PostgreSQL)

Initialized automatically on startup via `src/config/initDb.js`:
- `roles` (`admin`, `group_owner`, `user`)
- `users` (`user_id`, `username`, `email`, `password_hash`, `full_name`, `profile_image`, `role_id`, `status`, `points`, `created_at`)
- `fan_groups` (`group_id`, `group_name`, `description`, `category`, `cover_image`, `owner_id`, `status`, `created_at`)
- `group_members` (`membership_id`, `user_id`, `group_id`, `status`, `joined_at`)
- `favorites` (`favorite_id`, `user_id`, `group_id`, `created_at`)
- `posts` (`post_id`, `user_id`, `group_id`, `title`, `content`, `image`, `status`, `created_at`)
- `comments` (`comment_id`, `post_id`, `user_id`, `comment_text`, `status`, `created_at`)
- `polls`, `poll_options`, `poll_votes`
- `notifications` (`notification_id`, `user_id`, `message`, `type`, `is_read`, `created_at`)
- `reports` (`report_id`, `user_id`, `post_id`, `comment_id`, `reason`, `status`, `created_at`)
- `badges`, `user_badges`

## Setup

```bash
cd backend
cp .env.example .env
# Update DB_* and JWT_SECRET in .env
npm install
npm run dev
```

Optional seed script with sample users, fan groups (`Stellar Saga`, `Neon Ronin`, `Crimson Court`, `Midnight Orchestra`), posts, comments, and polls:

```bash
npm run seed
```

## API Endpoints Overview

- `GET /api/health` — Server health check
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/me`
- `GET /api/groups`, `GET /api/groups/:id`, `POST /api/groups`, `PUT /api/groups/:id`, `DELETE /api/groups/:id`
- `POST /api/groups/:id/join`, `DELETE /api/groups/:id/leave`, `GET /api/groups/:id/members`, `PATCH /api/groups/:id/members/:userId`
- `GET /api/favorites`, `POST /api/favorites/:groupId`, `DELETE /api/favorites/:groupId`
- `GET /api/posts`, `GET /api/posts/pending`, `GET /api/posts/:id`, `POST /api/posts`, `PATCH /api/posts/:id/moderate`, `PUT /api/posts/:id`, `DELETE /api/posts/:id`
- `GET /api/posts/:id/comments`, `POST /api/posts/:id/comments`, `DELETE /api/comments/:commentId`
- `GET /api/polls`, `GET /api/polls/:id`, `POST /api/polls`, `POST /api/polls/:id/vote`, `PATCH /api/polls/:id/close`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- `GET /api/badges`, `GET /api/badges/me`, `GET /api/badges/leaderboard`
- `POST /api/reports`
- `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id`, `GET /api/admin/groups`, `PATCH /api/admin/groups/:id/status`, `GET /api/admin/moderation/posts`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`
