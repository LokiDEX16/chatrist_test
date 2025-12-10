"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import {
  Flow,
  FlowActionType,
  Integration,
  MatchType,
  TriggerType,
} from "@/lib/types";

const triggerOptions: Array<{ label: string; value: TriggerType }> = [
  { label: "Comment keyword", value: "comment_keyword" },
  { label: "DM keyword", value: "dm_keyword" },
];

const matchOptions: Array<{ label: string; value: MatchType }> = [
  { label: "Exact match", value: "exact" },
  { label: "Contains", value: "contains" },
];

const actionOptions: Array<{
  type: FlowActionType;
  label: string;
  description: string;
  requiresTemplate?: boolean;
}> = [
  {
    type: "send_dm",
    label: "Send DM",
    description: "Send a personalized DM template.",
    requiresTemplate: true,
  },
  {
    type: "reply_comment",
    label: "Reply to comment",
    description: "Reply publicly to the triggering comment.",
    requiresTemplate: true,
  },
  {
    type: "save_contact",
    label: "Save contact to database",
    description: "Upsert into contacts table.",
  },
  {
    type: "notify_admin",
    label: "Send notification to admin",
    description: "Email/slack notification for manual follow-up.",
  },
];

type FlowBuilderFormProps = {
  initialValue?: Partial<Flow>;
  mode: "create" | "edit";
};

const defaultTemplates: Record<FlowActionType, string> = {
  send_dm: "Hey {{username}}, thanks for reaching out! 🎉",
  reply_comment: "Appreciate you, {{username}} — DM heading your way.",
  save_contact: "",
  notify_admin: "New automation trigger from {{username}}",
};

export function FlowBuilderForm({ initialValue, mode }: FlowBuilderFormProps) {
  const formId = useId();
  const [name, setName] = useState(initialValue?.name ?? "");
  const [description, setDescription] = useState(
    initialValue?.description ?? "",
  );
  const [targetPlatforms, setTargetPlatforms] = useState<Flow["targetPlatforms"]>(
    initialValue?.targetPlatforms ?? ["instagram"],
  );
  const [triggerType, setTriggerType] = useState<TriggerType>(
    initialValue?.triggers?.[0]?.type ?? "comment_keyword",
  );
  const [matchType, setMatchType] = useState<MatchType>(
    initialValue?.triggers?.[0]?.matchType ?? "contains",
  );
  const [keywords, setKeywords] = useState(
    initialValue?.triggers?.[0]?.keywords?.join(", ") ?? "demo, price",
  );
  const [actions, setActions] = useState<FlowActionType[]>(
    initialValue?.actions?.map((action) => action.type) ?? ["send_dm"],
  );
  const [templates, setTemplates] = useState<Record<FlowActionType, string>>(
    actionOptions.reduce((acc, option) => {
      const fromFlow = initialValue?.actions?.find(
        (action) => action.type === option.type,
      );
      return {
        ...acc,
        [option.type]: fromFlow?.template ?? defaultTemplates[option.type],
      };
    }, {} as Record<FlowActionType, string>),
  );
  const [conditions, setConditions] = useState({
    existingContactsOnly: false,
    instagramOnly: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewPlatform, setPreviewPlatform] = useState<Integration["platform"]>(
    (initialValue?.targetPlatforms?.[0] as Integration["platform"]) ?? "instagram",
  );
  const [selectedContent, setSelectedContent] = useState<{
    posts: string[];
    stories: string[];
  }>({ posts: [], stories: [] });

  const socialContent: Record<
    Integration["platform"],
    {
      posts: { id: string; title: string; performance: string }[];
      stories: { id: string; title: string; expiresIn: string }[];
    }
  > = {
    instagram: {
      posts: [
        { id: "ig-post-1", title: "Launch teaser reel", performance: "18% CTR" },
        { id: "ig-post-2", title: "Customer testimonial", performance: "Saved 42x" },
      ],
      stories: [
        { id: "ig-story-1", title: "48-hr promo story", expiresIn: "Expires in 12h" },
        { id: "ig-story-2", title: "Behind the scenes", expiresIn: "Expires in 4h" },
      ],
    },
    facebook: {
      posts: [
        { id: "fb-post-1", title: "Messenger automation announcement", performance: "Top 5 post" },
        { id: "fb-post-2", title: "FAQ carousel", performance: "CTR 9.2%" },
      ],
      stories: [
        { id: "fb-story-1", title: "Storefront sneak peek", expiresIn: "Expires in 20h" },
        { id: "fb-story-2", title: "Weekly tip", expiresIn: "Expires in 6h" },
      ],
    },
  };

  const activePreviewPlatform =
    targetPlatforms.includes(previewPlatform) && targetPlatforms.length
      ? previewPlatform
      : (targetPlatforms[0] as Integration["platform"]) ?? "instagram";
  const platformContent = socialContent[activePreviewPlatform];

  function togglePlatform(platform: Flow["targetPlatforms"][number]) {
    setTargetPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform],
    );
  }

  function toggleAction(action: FlowActionType) {
    setActions((prev) =>
      prev.includes(action)
        ? prev.filter((item) => item !== action)
        : [...prev, action],
    );
  }

  function toggleContentSelection(type: "posts" | "stories", id: string) {
    setSelectedContent((prev) => {
      const alreadySelected = prev[type].includes(id);
      return {
        ...prev,
        [type]: alreadySelected
          ? prev[type].filter((item) => item !== id)
          : [...prev[type], id],
      };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    const payload = {
      name,
      description,
      targetPlatforms,
      trigger: {
        type: triggerType,
        matchType,
        keywords: keywords.split(",").map((keyword) => keyword.trim()),
      },
      actions: actions.map((action) => ({
        type: action,
        template: templates[action],
      })),
      conditions,
      contentSelections: selectedContent,
    };

    console.info("Flow payload →", payload);
    await new Promise((resolve) => setTimeout(resolve, 800));

    setStatusMessage(
      mode === "create"
        ? "Flow saved and queued for activation."
        : "Flow changes synced successfully.",
    );
    setIsSubmitting(false);
  }

  return (
    <form
      aria-labelledby={`${formId}-title`}
      className="space-y-8"
      onSubmit={handleSubmit}
    >
      <fieldset className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur">
        <legend
          id={`${formId}-title`}
          className="text-lg font-semibold text-white"
        >
          Flow basics
        </legend>
        <p className="text-sm text-white/70">
          Give the automation an internal name plus optional description.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-white/80">
            Flow name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70"
            />
          </label>

          <label className="text-sm font-medium text-white/80">
            Description
            <input
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Reply to comments mentioning pricing."
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70"
            />
          </label>
        </div>

        <div className="mt-6">
          <p className="text-sm font-medium text-white/80">Target platforms</p>
          <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Target platforms">
            {["instagram", "facebook"].map((platform) => (
              <button
                type="button"
                key={platform}
                onClick={() =>
                  togglePlatform(platform as Flow["targetPlatforms"][number])
                }
                className={clsx(
                  "rounded-full border px-4 py-2 text-sm capitalize transition",
                  targetPlatforms.includes(
                    platform as Flow["targetPlatforms"][number],
                  )
                    ? "border-transparent bg-gradient-to-r from-violet-600 to-cyan-400 text-white shadow-lg shadow-violet-500/30"
                    : "border-white/20 bg-white/10 text-white/70",
                )}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Choose content to automate
            </h3>
            <p className="text-sm text-white/70">
              Pick posts or stories to power triggers. We’ll hydrate these from Meta once you connect your account.
            </p>
          </div>
          <div className="flex gap-2">
            {(["instagram", "facebook"] as Integration["platform"][]).map(
              (platform) => {
                const isEnabled = targetPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    disabled={!isEnabled}
                    onClick={() => setPreviewPlatform(platform)}
                    className={clsx(
                      "rounded-full px-4 py-2 text-sm capitalize transition",
                      previewPlatform === platform
                        ? "bg-gradient-to-r from-violet-600 to-cyan-400 text-white shadow-lg shadow-violet-500/30"
                        : "border border-white/20 text-white/70",
                      !isEnabled && "opacity-40 cursor-not-allowed",
                    )}
                  >
                    {platform}
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">
              Posts · {selectedContent.posts.length} selected
            </p>
            <div className="mt-4 space-y-3">
              {platformContent.posts.map((post) => {
                const isSelected = selectedContent.posts.includes(post.id);
                return (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80"
                  >
                    <p className="font-semibold text-white">{post.title}</p>
                    <p className="text-xs text-white/60">{post.performance}</p>
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? "primary" : "ghost"}
                      className="mt-3"
                      onClick={() => toggleContentSelection("posts", post.id)}
                    >
                      {isSelected ? "Selected" : "Use this post"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">
              Stories · {selectedContent.stories.length} selected
            </p>
            <div className="mt-4 space-y-3">
              {platformContent.stories.map((story) => {
                const isSelected = selectedContent.stories.includes(story.id);
                return (
                  <div
                    key={story.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80"
                  >
                    <p className="font-semibold text-white">{story.title}</p>
                    <p className="text-xs text-white/60">{story.expiresIn}</p>
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? "primary" : "ghost"}
                      className="mt-3"
                      onClick={() =>
                        toggleContentSelection("stories", story.id)
                      }
                    >
                      {isSelected ? "Selected" : "Use this story"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <fieldset className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <legend className="text-lg font-semibold text-white">
          Trigger configuration
        </legend>
        <p className="text-sm text-white/70">
          Map comment/DM keywords to match logic. These values are stored under{" "}
          <code className="rounded bg-white/10 px-1 py-0.5">triggers</code>.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <label className="text-sm font-medium text-white/80">
            Trigger type
            <select
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none"
              value={triggerType}
              onChange={(event) =>
                setTriggerType(event.target.value as TriggerType)
              }
            >
              {triggerOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-white/80">
            Match type
            <select
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none"
              value={matchType}
              onChange={(event) =>
                setMatchType(event.target.value as MatchType)
              }
            >
              {matchOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-white/80">
            Trigger keywords
            <input
              type="text"
              value={keywords}
              onChange={(event) => setKeywords(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none"
            />
          </label>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex items-start gap-3 text-sm text-white/70">
            <input
              type="checkbox"
              checked={conditions.existingContactsOnly}
              onChange={(event) =>
                setConditions((prev) => ({
                  ...prev,
                  existingContactsOnly: event.target.checked,
                }))
              }
              className="mt-1 h-4 w-4 rounded border-white/30 bg-transparent"
            />
            Only trigger if the user already exists as a contact
          </label>
          <label className="flex items-start gap-3 text-sm text-white/70">
            <input
              type="checkbox"
              checked={conditions.instagramOnly}
              onChange={(event) =>
                setConditions((prev) => ({
                  ...prev,
                  instagramOnly: event.target.checked,
                }))
              }
              className="mt-1 h-4 w-4 rounded border-white/30 bg-transparent"
            />
            Limit to Instagram conversations only
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <legend className="text-lg font-semibold text-white">Actions</legend>
        <p className="text-sm text-white/70">
          Define the automation steps. Each selection inserts a record into the{" "}
          <code className="rounded bg-white/10 px-1 py-0.5">actions</code> table.
        </p>

        <div className="mt-6 space-y-4">
          {actionOptions.map((action) => (
            <div
              key={action.type}
              className="rounded-2xl border border-white/10 bg-white/10 p-5"
            >
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={actions.includes(action.type)}
                  onChange={() => toggleAction(action.type)}
                  className="mt-1 h-4 w-4 rounded border-white/30 bg-transparent"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {action.label}
                  </p>
                  <p className="text-sm text-white/70">{action.description}</p>
                </div>
              </label>

              {action.requiresTemplate && actions.includes(action.type) ? (
                <textarea
                  className="mt-4 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none"
                  rows={3}
                  value={templates[action.type]}
                  onChange={(event) =>
                    setTemplates((prev) => ({
                      ...prev,
                      [action.type]: event.target.value,
                    }))
                  }
                />
              ) : null}
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {mode === "create" ? "Save & Activate" : "Save changes"}
        </Button>
        <Button type="button" variant="ghost">
          Test with sample event
        </Button>
        {statusMessage ? (
          <span
            className="text-sm font-medium text-emerald-600"
            aria-live="polite"
          >
            {statusMessage}
          </span>
        ) : null}
      </div>
    </form>
  );
}
