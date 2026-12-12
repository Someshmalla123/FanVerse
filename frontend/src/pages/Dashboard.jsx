import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FanverseLogo } from "../components/ui/Icons.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { listGroupsRequest } from "../api/groups.js";
import {
  listPostsRequest,
  createPostRequest,
  listFavoritesRequest,
  listPollsRequest,
  votePollRequest,
  getMyBadgesRequest,
  listNotificationsRequest,
} from "../api/dashboard.js";

const SIDEBAR_ITEMS = [
  { id: "feed", label: "Home feed" },
  { id: "fandoms", label: "My fandoms" },
  { id: "favorites", label: "Favorites" },
  { id: "polls", label: "Polls" },
  { id: "events", label: "Events" },
  { id: "badges", label: "Badges" },
  { id: "notifications", label: "Notifications" },
];

const UPCOMING_EVENTS = [
  { date: "Oct 18", title: "Season 3 Watch Party" },
  { date: "Oct 24", title: "Fan Art Showcase" },
  { date: "Nov 02", title: "Live Q&A" },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("feed");
  const [search, setSearch] = useState("");
  const [groups, setGroups] = useState([]);
  const [posts, setPosts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [polls, setPolls] = useState([]);
  const [badgesInfo, setBadgesInfo] = useState({
    points: user?.points ?? 0,
    level: user?.level ?? 1,
    points_to_next_level: 200,
    earned_badges: [],
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      listGroupsRequest(),
      listPostsRequest(),
      listFavoritesRequest(),
      listPollsRequest(),
      getMyBadgesRequest(),
      listNotificationsRequest(),
    ]).then(([gRes, pRes, fRes, pollRes, bRes, nRes]) => {
      if (gRes.status === "fulfilled" && gRes.value.groups) {
        setGroups(gRes.value.groups);
        if (gRes.value.groups.length > 0) {
          setSelectedGroupId(String(gRes.value.groups[0].group_id));
        }
      }
      if (pRes.status === "fulfilled" && pRes.value.posts) {
        setPosts(pRes.value.posts);
      }
      if (fRes.status === "fulfilled" && fRes.value.favorites) {
        setFavorites(fRes.value.favorites);
      }
      if (pollRes.status === "fulfilled" && pollRes.value.polls) {
        setPolls(pollRes.value.polls);
      }
      if (bRes.status === "fulfilled" && bRes.value) {
        setBadgesInfo(bRes.value);
      }
      if (nRes.status === "fulfilled" && nRes.value) {
        setNotifications(nRes.value.notifications || []);
        setUnreadCount(nRes.value.unread_count || 0);
      }
    });
  }, []);

  async function handleCreatePost(e) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    if (!selectedGroupId || !postTitle.trim() || !postContent.trim()) {
      setErrorMsg("Select a fandom, enter a title, and write your post.");
      return;
    }

    setPosting(true);
    try {
      const res = await createPostRequest({
        group_id: Number(selectedGroupId),
        title: postTitle.trim(),
        content: postContent.trim(),
      });
      setStatusMsg(res.message || "Post submitted!");
      setPostTitle("");
      setPostContent("");
      if (res.post?.status === "approved") {
        setPosts((prev) => [res.post, ...prev]);
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not create post");
    } finally {
      setPosting(false);
    }
  }

  async function handleVote(pollId, optionId) {
    setErrorMsg("");
    try {
      const res = await votePollRequest(pollId, optionId);
      setPolls((prev) =>
        prev.map((p) => (p.poll_id === pollId ? res.poll : p)),
      );
    } catch (err) {
      setErrorMsg(err.message || "Could not submit vote");
    }
  }

  const filteredPosts = search.trim()
    ? posts.filter(
        (p) =>
          p.title?.toLowerCase().includes(search.toLowerCase()) ||
          p.content?.toLowerCase().includes(search.toLowerCase()) ||
          p.group_name?.toLowerCase().includes(search.toLowerCase()),
      )
    : posts;

  const progressPercent = Math.min(
    100,
    Math.round(((badgesInfo.points % 200) / 200) * 100),
  );

  return (
    <div className="min-h-screen bg-[#08070f] text-white flex">
      {/* Left Sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col justify-between border-r border-white/5 bg-[#0b0914] p-5">
        <div className="space-y-8">
          <Link to="/" className="block">
            <FanverseLogo />
          </Link>

          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#1a142d] text-white border border-purple-500/30"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === "notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl bg-[#131022] border border-[#261f3f] p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold">
              {(user?.full_name || user?.username || "F")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {user?.full_name || user?.username}
              </div>
              <div className="text-[11px] text-zinc-400">
                Level {badgesInfo.level} · {badgesInfo.points} pts
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full py-1.5 text-[11px]"
            onClick={logout}
          >
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content + Right Sidebar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between gap-4 bg-[#08070f]/80 backdrop-blur-md sticky top-0 z-30">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fandoms, posts, fans"
            className="w-full max-w-md rounded-full bg-[#131022] border border-[#261f3f] px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
          />
          <div className="flex items-center gap-3">
            <a href="#composer">
              <Button variant="primary" className="px-4 py-2 text-xs">
                Create post
              </Button>
            </a>
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-6 max-w-7xl w-full mx-auto">
          {/* Center Column */}
          <div className="xl:col-span-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome back, {user?.full_name?.split(" ")[0] || user?.username}
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {groups.length} fandoms available · {favorites.length} favorites saved
                </p>
              </div>
              <span className="rounded-full bg-[#17122b] border border-purple-500/30 px-3.5 py-1 text-xs font-medium text-purple-300">
                {badgesInfo.points} pts · Level {badgesInfo.level}
              </span>
            </div>

            {/* My Fandoms */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                My fandoms
              </h2>
              <div className="flex flex-wrap gap-2">
                {groups.length > 0 ? (
                  groups.map((g) => (
                    <span
                      key={g.group_id}
                      className="rounded-full bg-[#1b1630] border border-[#2d244d] px-3.5 py-1.5 text-xs text-zinc-200"
                    >
                      {g.group_name}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-zinc-500">
                    No fandoms loaded yet.
                  </span>
                )}
              </div>
            </div>

            {/* Post Composer */}
            <form
              id="composer"
              onSubmit={handleCreatePost}
              className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-4 space-y-3"
            >
              <Alert type="error" message={errorMsg} />
              <Alert type="success" message={statusMsg} />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Post title..."
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="sm:col-span-2 rounded-xl bg-[#0d0b17] border border-[#261f3f] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                <select
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                  className="rounded-xl bg-[#0d0b17] border border-[#261f3f] px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                >
                  {groups.map((g) => (
                    <option key={g.group_id} value={g.group_id}>
                      {g.group_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 items-center">
                <input
                  type="text"
                  placeholder="Share something with your fandoms..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="flex-1 rounded-xl bg-[#0d0b17] border border-[#261f3f] px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="px-5 py-2 text-xs shrink-0"
                  disabled={posting}
                >
                  {posting ? "Posting..." : "Post"}
                </Button>
              </div>
            </form>

            {/* Feed Posts */}
            <div className="space-y-4">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <article
                    key={post.post_id}
                    className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {post.author_name || post.author_username}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {post.group_name}
                        </div>
                      </div>
                      <span className="rounded-full bg-[#1b1630] border border-[#2d244d] px-3 py-1 text-[11px] text-purple-300">
                        {post.group_name}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-white">
                      {post.title}
                    </h3>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {post.content}
                    </p>
                    <div className="text-[11px] text-zinc-500 pt-1">
                      {post.comment_count ?? 0} comments
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-8 text-center text-xs text-zinc-400">
                  No posts yet. Be the first to share something with your fandom!
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="xl:col-span-4 space-y-5">
            {/* Points & Level */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-3">
              <div className="text-xs font-semibold text-zinc-400">
                Points & level
              </div>
              <div className="text-2xl font-bold text-white">
                {badgesInfo.points} pts
              </div>
              <div className="h-2 rounded-full bg-[#1f1a36] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="text-[11px] text-zinc-400">
                {badgesInfo.points_to_next_level} pts to Level{" "}
                {badgesInfo.level + 1}
              </div>
            </div>

            {/* Badges */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-3">
              <div className="text-xs font-semibold text-zinc-400">Badges</div>
              <div className="flex flex-wrap gap-2">
                {badgesInfo.earned_badges?.length > 0 ? (
                  badgesInfo.earned_badges.map((b) => (
                    <span
                      key={b.badge_id}
                      className="rounded-xl bg-[#1b1630] border border-purple-500/30 px-3 py-1.5 text-[11px] text-purple-200"
                    >
                      {b.name}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-zinc-500">
                    Join fandoms or vote in polls to earn badges!
                  </span>
                )}
              </div>
            </div>

            {/* Active Polls */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-3">
              <div className="text-xs font-semibold text-zinc-400">
                Active polls
              </div>
              {polls.length > 0 ? (
                polls.slice(0, 3).map((poll) => (
                  <div
                    key={poll.poll_id}
                    className="rounded-xl bg-[#0d0b17] border border-[#241d3c] p-3 space-y-2"
                  >
                    <div className="text-xs font-medium text-white">
                      {poll.question}
                    </div>
                    <div className="space-y-1.5">
                      {poll.options?.map((opt) => {
                        const voted =
                          poll.user_voted_option_id === opt.option_id;
                        return (
                          <button
                            key={opt.option_id}
                            type="button"
                            disabled={Boolean(poll.user_voted_option_id)}
                            onClick={() =>
                              handleVote(poll.poll_id, opt.option_id)
                            }
                            className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] border transition cursor-pointer ${
                              voted
                                ? "border-purple-500 bg-purple-500/15 text-white"
                                : "border-[#261f3f] bg-[#131022] text-zinc-300 hover:border-purple-500/40"
                            }`}
                          >
                            <span>{opt.option_text}</span>
                            <span className="text-zinc-400">
                              {opt.percentage}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-500">No active polls right now.</p>
              )}
            </div>

            {/* Upcoming Events */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-2.5">
              <div className="text-xs font-semibold text-zinc-400">
                Upcoming events
              </div>
              {UPCOMING_EVENTS.map((ev) => (
                <div
                  key={ev.title}
                  className="text-xs text-zinc-300 flex items-center gap-2"
                >
                  <span className="text-purple-400 font-medium">{ev.date}</span>
                  <span>·</span>
                  <span>{ev.title}</span>
                </div>
              ))}
            </div>

            {/* Notifications */}
            <div className="rounded-2xl bg-[#120f20] border border-[#261f3f] p-5 space-y-2.5">
              <div className="text-xs font-semibold text-zinc-400">
                Notifications
              </div>
              {notifications.length > 0 ? (
                notifications.slice(0, 4).map((n) => (
                  <div key={n.notification_id} className="text-xs text-zinc-300">
                    {n.message}
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-500">You&apos;re all caught up.</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
