import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { fetchConversations } from "@/lib/data-service";

export default async function ConversationsPage({
  searchParams,
}: {
  searchParams?: { conversation?: string };
}) {
  const conversation = searchParams?.conversation;
  const conversationList = await fetchConversations();
  const activeConversation =
    conversationList.find((item) => item.id === conversation) ??
    conversationList[0];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Conversations"
        description="DM and comment threads with realtime updates through Supabase Realtime."
        actions={
          <Badge variant="outline">
            Listening on /functions/v1/meta-webhook
          </Badge>
        }
      />

      <div className="grid min-h-[520px] gap-4 rounded-3xl border border-white/10 bg-white/5 shadow-2xl shadow-black/40 backdrop-blur lg:grid-cols-[320px_1fr]">
        <aside className="border-b border-white/10 px-4 py-4 lg:border-b-0 lg:border-r">
          <div className="mb-4 text-xs uppercase tracking-[0.3em] text-white/60">
            Inbox
          </div>
          <div className="space-y-2">
            {conversationList.map((item) => (
              <Link
                key={item.id}
                href={`/conversations?conversation=${item.id}`}
                className={`block rounded-2xl px-3 py-3 text-left ${
                  activeConversation?.id === item.id
                    ? "bg-gradient-to-r from-violet-600/80 to-cyan-400/70 text-white shadow-lg shadow-violet-500/40"
                    : "text-white/70 hover:bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span className="font-semibold capitalize">
                    {item.platform}
                  </span>
                  <span>
                    {new Date(item.updatedAt).toLocaleDateString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-sm font-semibold">
                  {item.contactName}{" "}
                  <span className="font-normal text-white/60">
                    {item.handle}
                  </span>
                </p>
                <p className="line-clamp-2 text-sm opacity-80">
                  {item.lastMessageSnippet}
                </p>
              </Link>
            ))}
          </div>
        </aside>

        <section className="flex flex-col justify-between px-4 py-6">
          {activeConversation ? (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-white">
                      {activeConversation.contactName}
                    </p>
                    <p className="text-sm text-white/60">{activeConversation.handle}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {activeConversation.platform}
                  </Badge>
                </div>

                <div
                  className="mt-6 space-y-4"
                  aria-live="polite"
                  aria-label="Conversation thread"
                >
                  {activeConversation.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`max-w-md rounded-2xl px-4 py-3 text-sm ${
                        message.direction === "outbound"
                          ? "ml-auto bg-gradient-to-r from-violet-600 to-cyan-400 text-white"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      <p>{message.body}</p>
                      <p className="mt-2 text-xs opacity-70">
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                Realtime subscriptions subscribe to{" "}
                <code className="rounded bg-white/10 px-1 py-0.5">messages</code> insert
                events using <code>@supabase/supabase-js</code>. Use optimistic updates
                to render outbound messages instantly while the Edge Function processes
                the automation.
              </div>
            </>
          ) : (
            <p className="text-sm text-white/60">Select a conversation to view its thread.</p>
          )}
        </section>
      </div>
    </div>
  );
}
