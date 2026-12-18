import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  CircleHelp,
  FileText,
  Folder,
  Github,
  Globe,
  Layers,
  Lightbulb,
  LogIn,
  LogOut,
  MessageSquare,
  PanelLeft,
  Palette,
  Paperclip,
  Pencil,
  Plug,
  Plus,
  Search,
  Upload,
  User,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { BeeMark } from "@/components/hive/HiveLogo";
import HexCell from "@/components/hive/HexCell";
import { HEX_CLIP_POINTY } from "@/components/hive/hexagon";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { PALETTE_NAME } from "@/lib/palette";

const PINNED = ["Writing studio", "Research notebook"];
const RECENT = ["Draft a project brief", "Notes from the workshop", "Compare onboarding ideas", "Outline a newsletter"];
const STARTERS = [
  { label: "Brainstorm an idea", icon: Lightbulb, prompt: "Help me brainstorm an idea for " },
  { label: "Draft something", icon: Pencil, prompt: "Help me draft " },
  { label: "Summarize notes", icon: FileText, prompt: "Summarize these notes: " },
];

const MODELS = [
  { name: "Hive Stella", note: "Balanced for everyday work" },
  { name: "Hive Bolt", note: "Fastest answers" },
  { name: "Hive Everest", note: "Careful thinking for hard problems" },
];

const menuBox = "rounded-2xl border-hive-tan p-1.5";
const menuItem = "cursor-pointer gap-3 rounded-lg px-3 py-2 text-sm focus:bg-secondary focus:text-foreground";
const menuSub = cn(menuItem, "data-[state=open]:bg-secondary [&>svg:last-child]:text-muted-foreground");

const notReady = () => toast("This part of Hive isn't ready yet.");

const sideItem =
  "flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[13px] text-primary-foreground/90 transition-colors hover:bg-primary-foreground/15";
const sideLabel = "pb-1 font-mono text-[10px] uppercase tracking-widest text-hive-pale";

// Zig-zag honeycomb: each cell sits half a cell lower than the one before, alternating left (ZIG) and right (ZAG).
const ZIG = "mt-[calc(3px_-_var(--hex)*0.433)]";
const ZAG = `${ZIG} ml-[calc(var(--hex)*0.75_+_6px)]`;

const longDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { dateStyle: "long" }) : "—";

type View = "search" | "account" | null;

const Chat = () => {
  const { user, isAdmin, isLoading: authLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(() => window.innerWidth >= 1024);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [webSearch, setWebSearch] = useState(true);
  const [model, setModel] = useState(MODELS[0].name);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Ctrl+U (Cmd+U on Mac) opens the file picker, as the Attach list says
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        fileRef.current?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The search and account pages live in the address (?view=search&q=… / ?view=account) so they survive a reload and the back button
  const [params, setParams] = useSearchParams();
  const searching = params.get("view") === "search";
  const onAccount = params.get("view") === "account";
  const query = params.get("q") ?? "";
  const setView = (view: View) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      if (view) next.set("view", view);
      else next.delete("view");
      return next;
    });

  const meta = (user?.user_metadata ?? {}) as Record<string, string | undefined>;
  const displayName = meta.full_name || meta.name || user?.email?.split("@")[0] || "";
  const initials = displayName.slice(0, 2).toUpperCase();
  const provider = user?.app_metadata?.provider ?? "email";
  const accountRows: [string, string][] = user
    ? [
        ["Name", displayName],
        ["Email", user.email ?? "—"],
        ["Email confirmed", user.email_confirmed_at ? "Yes" : "Not yet"],
        ["Signed in with", provider === "email" ? "Email and password" : provider[0].toUpperCase() + provider.slice(1)],
        ["Can write blog posts", isAdmin ? "Yes" : "No"],
        ["Member since", longDate(user.created_at)],
        ["Last signed in", longDate(user.last_sign_in_at)],
      ]
    : [];
  const hiveRows: [string, string][] = [
    ["Plan", "Free"],
    ["Assistant model", model],
    ["Web search", webSearch ? "On" : "Off"],
    ["Colours", PALETTE_NAME],
    ["App", "Hive for web"],
  ];
  const setQuery = (q: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (q) next.set("q", q);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());
  const foundProjects = PINNED.filter(matches);
  const foundChats = RECENT.filter(matches);

  const closeOnPhone = () => {
    if (window.innerWidth < 1024) setMenuOpen(false);
  };

  const fill = (text: string) => {
    setMessage(text);
    closeOnPhone();
    if (searching || onAccount) setView(null);
    // The message box is only on screen once the search or account page has closed
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    toast("Hive can't reply yet — answers aren't connected.");
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* Dim the page behind the menu on phones */}
      {menuOpen && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-primary/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        aria-label="Workspace"
        className={cn(
          "hex-menu z-40 flex h-full w-[calc(var(--hex)*1.75_+_30px)] shrink-0 flex-col bg-background transition-[margin,transform] duration-300",
          "fixed lg:static",
          menuOpen ? "translate-x-0 lg:ml-0" : "-translate-x-full lg:translate-x-0 lg:-ml-[calc(var(--hex)*1.75_+_30px)]",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-hive-tan bg-hive-sand px-4">
          <Link to="/" aria-label="Hive home" className="flex items-center gap-2.5">
            <span
              style={{ clipPath: HEX_CLIP_POINTY }}
              className="flex h-11 w-[38px] items-center justify-center bg-accent text-accent-foreground"
            >
              <BeeMark className="h-7 w-7" />
            </span>
            <span className="text-2xl font-semibold">Hive</span>
          </Link>
          <button
            aria-label="Hide menu"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-2 text-foreground transition-colors hover:bg-background/60"
          >
            <PanelLeft size={18} />
          </button>
        </div>

        {/* Honeycomb menu: hexagons zig-zag left and right, interlocking, each holding one group */}
        <nav className="flex flex-1 flex-col items-start overflow-y-auto px-3 pb-4 pt-3 [scrollbar-width:none]">
          <HexCell className="gap-1 bg-primary text-primary-foreground">
            <button
              onClick={() => fill("")}
              className="mb-1 flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
            >
              <Plus size={16} />
              New chat
            </button>
            <button
              onClick={() => {
                setView("search");
                closeOnPhone();
              }}
              aria-current={searching ? "page" : undefined}
              className={cn(sideItem, searching && "bg-primary-foreground/15")}
            >
              <Search size={15} />
              Search
            </button>
            <button onClick={notReady} className={sideItem}>
              <Folder size={15} />
              Projects
            </button>
          </HexCell>

          <HexCell className={cn(ZAG, "gap-0.5 bg-hive-umber text-primary-foreground")}>
            <p className={sideLabel}>Pinned</p>
            {PINNED.map((name) => (
              <button key={name} onClick={notReady} className={sideItem}>
                <Folder size={15} className="shrink-0" />
                <span className="truncate">{name}</span>
              </button>
            ))}
          </HexCell>

          <HexCell className={cn(ZIG, "bg-hive-cocoa px-4 text-primary-foreground")}>
            <p className={sideLabel}>Recent chats</p>
            {RECENT.map((name) => (
              <button key={name} onClick={() => fill(name)} className={cn(sideItem, "py-1")}>
                <MessageSquare size={14} className="shrink-0" />
                <span className="truncate">{name}</span>
              </button>
            ))}
          </HexCell>

          <HexCell
            className={cn(ZAG, "bg-hive-pale text-foreground transition-colors", onAccount ? "bg-accent" : "hover:bg-hive-tan")}
          >
            <button
              onClick={() => {
                setView("account");
                closeOnPhone();
              }}
              aria-current={onAccount ? "page" : undefined}
              className="group flex flex-col items-center gap-1 rounded-2xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-transform group-hover:scale-110">
                {user && initials ? initials : <User size={16} />}
              </span>
              <span className="text-[13px] font-medium leading-tight">Personal workspace</span>
              <span className={cn("text-xs", onAccount ? "text-accent-foreground/80" : "text-muted-foreground")}>
                Free plan
              </span>
            </button>
          </HexCell>
        </nav>
      </aside>

      <main id="main-content" className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-hive-tan bg-hive-sand px-4 md:px-6">
          <div className="flex items-center gap-2 text-sm">
            {!menuOpen && (
              <button
                aria-label="Show menu"
                onClick={() => setMenuOpen(true)}
                className="-ml-2 rounded-lg p-2 text-foreground transition-colors hover:bg-background/60"
              >
                <PanelLeft size={18} />
              </button>
            )}
            <span className="text-muted-foreground">Workspace</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">{searching ? "Search" : onAccount ? "Account" : "New chat"}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-background px-3 py-1 text-xs font-medium">Free plan</span>
            <Link
              to="/contact"
              aria-label="Help"
              className="rounded-full p-1 text-foreground transition-colors hover:bg-background/60"
            >
              <CircleHelp size={18} />
            </Link>
          </div>
        </header>

        {searching ? (
          <motion.section
            aria-label="Search"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="shrink-0 border-b border-border px-4 py-4 md:px-6">
              <div className="mx-auto flex w-full max-w-[760px] items-center gap-3">
                <label className="flex flex-1 items-center gap-3 rounded-full border border-hive-tan bg-card px-4 py-2.5 shadow-sm transition-shadow focus-within:shadow-md">
                  <Search size={18} className="shrink-0 text-muted-foreground" />
                  <input
                    type="search"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search chats and projects"
                    placeholder="Search chats and projects…"
                    className="w-full bg-transparent text-base placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      <X size={16} />
                    </button>
                  )}
                </label>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
              <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
                {foundProjects.length + foundChats.length === 0 ? (
                  <p role="status" className="py-16 text-center text-muted-foreground">
                    Nothing matches “{query.trim()}”.
                  </p>
                ) : (
                  [
                    { title: "Projects", items: foundProjects, icon: Folder, open: notReady },
                    { title: "Chats", items: foundChats, icon: MessageSquare, open: fill },
                  ]
                    .filter((group) => group.items.length > 0)
                    .map(({ title, items, icon: Icon, open }) => (
                      <div key={title}>
                        <h2 className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                          {title}
                        </h2>
                        <ul className="overflow-hidden rounded-2xl border border-hive-tan bg-card">
                          {items.map((name) => (
                            <li key={name} className="border-b border-border last:border-b-0">
                              <button
                                type="button"
                                onClick={() => open(name)}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-secondary"
                              >
                                <Icon size={16} className="shrink-0 text-accent-strong" />
                                <span className="truncate">{name}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                )}
              </div>
            </div>
          </motion.section>
        ) : onAccount ? (
          <motion.section
            aria-label="Account"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-8 md:px-6"
          >
            <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
              <div className="flex items-center gap-4">
                <span
                  style={{ clipPath: HEX_CLIP_POINTY }}
                  className="flex h-[74px] w-16 shrink-0 items-center justify-center bg-accent text-xl font-semibold text-accent-foreground"
                >
                  {user && initials ? initials : <User size={26} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-2xl font-semibold sm:text-3xl">
                    {user ? displayName : "Personal workspace"}
                  </h1>
                  <p className="truncate text-sm text-muted-foreground">
                    {user ? user.email : authLoading ? "Checking your account…" : "You’re not signed in"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  Close
                </button>
              </div>

              {!user && !authLoading && (
                <div className="flex flex-col items-start gap-3 rounded-2xl border border-hive-tan bg-card p-5">
                  <p className="text-sm text-muted-foreground">
                    Sign in to see your name, email and account details here.
                  </p>
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-hive-amber"
                  >
                    <LogIn size={16} />
                    Sign in
                  </Link>
                </div>
              )}

              {[
                { title: "Your account", rows: accountRows },
                { title: "Hive", rows: hiveRows },
              ]
                .filter((group) => group.rows.length > 0)
                .map(({ title, rows }) => (
                  <div key={title}>
                    <h2 className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                      {title}
                    </h2>
                    <dl className="overflow-hidden rounded-2xl border border-hive-tan bg-card">
                      {rows.map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-3 text-sm last:border-b-0"
                        >
                          <dt className="shrink-0 text-muted-foreground">{label}</dt>
                          <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}

              {user && (
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    toast("You’re signed out.");
                  }}
                  className="inline-flex items-center gap-2 self-start rounded-full border border-hive-tan px-5 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              )}
            </div>
          </motion.section>
        ) : (
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex w-full max-w-[700px] flex-col items-center text-center"
          >
            <motion.span
              initial={{ scale: 0.6, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: "backOut" }}
              className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-hive-pale"
            >
              <BeeMark className="h-12 w-12" />
            </motion.span>
            <h1 className="mb-4 text-[36px] font-semibold leading-none sm:text-[52px]">What’s on your mind?</h1>
            <p className="mb-8 text-base text-muted-foreground">
              Ask a question, work through an idea, or start making something.
            </p>

            <form
              onSubmit={send}
              className="w-full rounded-2xl border border-hive-tan bg-card p-4 text-left shadow-sm transition-shadow focus-within:shadow-md"
            >
              <textarea
                ref={inputRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) send(e);
                }}
                rows={2}
                aria-label="Message"
                placeholder="Ask Hive anything…"
                className="w-full resize-none bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
              />
              <input
                ref={fileRef}
                type="file"
                multiple
                aria-label="Upload files"
                className="hidden"
                onChange={(e) => {
                  const names = Array.from(e.target.files ?? []).map((f) => f.name);
                  setFiles((prev) => [...prev, ...names.filter((n) => !prev.includes(n))]);
                  e.target.value = "";
                }}
              />
              {files.length > 0 && (
                <ul className="mt-1 flex flex-wrap gap-2">
                  {files.map((name) => (
                    <li
                      key={name}
                      className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full bg-hive-pale py-1 pl-3 pr-1.5 text-xs font-medium"
                    >
                      <Paperclip size={12} className="shrink-0" />
                      <span className="truncate">{name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => setFiles((prev) => prev.filter((n) => n !== name))}
                        className="rounded-full p-0.5 transition-colors hover:bg-background"
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 flex items-center justify-between">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary data-[state=open]:bg-secondary"
                    >
                      <Paperclip size={14} />
                      Attach
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" align="start" sideOffset={8} className={cn(menuBox, "w-60")}>
                    <DropdownMenuItem className={menuItem} onSelect={() => fileRef.current?.click()}>
                      <Upload size={16} />
                      Upload
                      <span className="ml-auto text-xs text-muted-foreground">Ctrl+U</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className={menuItem} onSelect={notReady}>
                      <AtSign size={16} />
                      Add files
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className={menuSub}>
                        <Layers size={16} />
                        Add to project
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                        {PINNED.map((name) => (
                          <DropdownMenuItem key={name} className={menuItem} onSelect={notReady}>
                            <Folder size={16} />
                            {name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuItem className={menuItem} onSelect={notReady}>
                      <Github size={16} />
                      Add from GitHub
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className={menuSub}>
                        <Palette size={16} />
                        Design system
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                        <DropdownMenuItem disabled className={menuItem}>
                          None added yet
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className={menuSub}>
                        <Plug size={16} />
                        Plugins
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                        <DropdownMenuItem disabled className={menuItem}>
                          None added yet
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuCheckboxItem
                      checked={webSearch}
                      onCheckedChange={setWebSearch}
                      onSelect={(e) => e.preventDefault()}
                      className={cn(
                        menuItem,
                        "[&>span:first-child]:left-auto [&>span:first-child]:right-3 [&>span:first-child]:text-accent-strong",
                      )}
                    >
                      <Globe size={16} />
                      Web search
                    </DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="flex items-center gap-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Model: ${model}`}
                        className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary data-[state=open]:bg-secondary"
                      >
                        {model}
                        <ChevronDown size={14} className="transition-transform group-data-[state=open]:rotate-180" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="top" align="end" sideOffset={8} className={cn(menuBox, "w-64")}>
                      {MODELS.map(({ name, note }) => (
                        <DropdownMenuItem key={name} className={menuItem} onSelect={() => setModel(name)}>
                          <span className="flex flex-col">
                            <span className="font-medium">{name}</span>
                            <span className="text-xs text-muted-foreground">{note}</span>
                          </span>
                          {model === name && <Check size={16} className="ml-auto shrink-0 text-accent-strong" />}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button
                    type="submit"
                    aria-label="Send"
                    disabled={!message.trim()}
                    style={{ clipPath: HEX_CLIP_POINTY }}
                    className="flex h-11 w-[38px] items-center justify-center bg-accent text-accent-foreground transition-all hover:bg-hive-amber focus-visible:bg-hive-amber focus-visible:outline-none disabled:opacity-50"
                  >
                    <ArrowUp size={18} />
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {STARTERS.map(({ label, icon: Icon, prompt }, i) => (
                <motion.button
                  key={label}
                  type="button"
                  onClick={() => fill(prompt)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                >
                  <Icon size={15} />
                  {label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
        )}

        <p className="shrink-0 px-4 pb-4 text-center text-xs text-muted-foreground">
          Hive can make mistakes. Double-check important information.
        </p>
      </main>
    </div>
  );
};

export default Chat;
