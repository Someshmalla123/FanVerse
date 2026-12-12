import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../layout/Container.jsx";
import FeatureCard from "./FeatureCard.jsx";
import {
  listGroupsRequest,
  joinGroupRequest,
  leaveGroupRequest,
} from "../../api/groups.js";
import { useAuth } from "../../hooks/useAuth.js";

const CATEGORIES = ["All", "Anime", "Music", "Gaming", "Film", "Sports"];

const FALLBACK_FANDOMS = [
  {
    group_id: "stellar-saga",
    group_name: "Stellar Saga",
    category: "Anime",
    trend: "Trending +12%",
    fansLabel: "182K fans",
    gradient: "from-violet-600 via-purple-600 to-fuchsia-500",
    is_member: false,
  },
  {
    group_id: "neon-ronin",
    group_name: "Neon Ronin",
    category: "Gaming",
    trend: "Trending +9%",
    fansLabel: "146K fans",
    gradient: "from-cyan-400 via-blue-600 to-indigo-700",
    is_member: false,
  },
  {
    group_id: "crimson-court",
    group_name: "Crimson Court",
    category: "Film",
    trend: "Trending +7%",
    fansLabel: "121K fans",
    gradient: "from-purple-600 via-pink-500 to-rose-400",
    is_member: false,
  },
  {
    group_id: "midnight-orchestra",
    group_name: "Midnight Orchestra",
    category: "Music",
    trend: "Trending +5%",
    fansLabel: "98K fans",
    gradient: "from-emerald-400 via-teal-500 to-sky-500",
    is_member: false,
  },
];

const GRADIENTS = [
  "from-violet-600 via-purple-600 to-fuchsia-500",
  "from-cyan-400 via-blue-600 to-indigo-700",
  "from-purple-600 via-pink-500 to-rose-400",
  "from-emerald-400 via-teal-500 to-sky-500",
];

export default function Features() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [groups, setGroups] = useState(FALLBACK_FANDOMS);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    listGroupsRequest({ category: selectedCategory })
      .then((data) => {
        if (!active || !Array.isArray(data.groups) || data.groups.length === 0) {
          return;
        }
        const mapped = data.groups.map((g, idx) => ({
          ...g,
          trend: `Trending +${12 - (idx % 4) * 2}%`,
          fansLabel: `${g.member_count ?? 0} fans`,
          gradient: GRADIENTS[idx % GRADIENTS.length],
        }));
        setGroups(mapped);
      })
      .catch(() => {
        // Fallback to prototype fandoms when backend/DB is offline
        if (!active) return;
        const filtered =
          selectedCategory === "All"
            ? FALLBACK_FANDOMS
            : FALLBACK_FANDOMS.filter((f) => f.category === selectedCategory);
        setGroups(filtered);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  async function handleToggleFollow(fandom) {
    if (!user) {
      navigate("/login");
      return;
    }
    if (typeof fandom.group_id !== "number") {
      setGroups((prev) =>
        prev.map((item) =>
          item.group_id === fandom.group_id
            ? { ...item, is_member: !item.is_member }
            : item,
        ),
      );
      return;
    }

    setBusyId(fandom.group_id);
    try {
      if (fandom.is_member) {
        await leaveGroupRequest(fandom.group_id);
      } else {
        await joinGroupRequest(fandom.group_id);
      }
      setGroups((prev) =>
        prev.map((item) =>
          item.group_id === fandom.group_id
            ? { ...item, is_member: !item.is_member }
            : item,
        ),
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section id="trending" className="py-10">
      <Container>
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Trending fandoms
          </h2>
          <a
            href="#trending"
            onClick={() => setSelectedCategory("All")}
            className="text-xs text-zinc-400 hover:text-white transition"
          >
            View all
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow-md shadow-purple-600/25"
                    : "bg-[#151126] text-zinc-300 border border-[#272042] hover:border-purple-500/40"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {groups.map((fandom) => (
            <FeatureCard
              key={fandom.group_id}
              fandom={fandom}
              busy={busyId === fandom.group_id}
              onToggleFollow={handleToggleFollow}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
