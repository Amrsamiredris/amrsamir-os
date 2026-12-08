import type { Metadata } from "next";
import { AdminFrame } from "@/components/admin/AdminFrame";
import { requireAdmin } from "@/lib/admin/session";
import data from "../../../../content/admin/sites.json";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My sites", robots: { index: false, follow: false } };

type Site = { name: string; what: string; urls: string[]; vercel: string; repo: string; status: string; note: string };

const STATUS: Record<string, { label: string; color: string }> = {
  live: { label: "Live", color: "#1f9d55" },
  check: { label: "Needs a check", color: "#c27c0e" },
  paused: { label: "Paused", color: "#8a8f98" },
};

const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default async function Sites() {
  await requireAdmin();
  const groups = data.groups as { key: string; name: string; sites: Site[] }[];
  const all = groups.flatMap((g) => g.sites);
  const count = (s: string) => all.filter((x) => x.status === s).length;

  return (
    <AdminFrame active="sites">
      <h1 className="display text-[clamp(40px,5vw,64px)]">My sites</h1>
      <p className="muted mt-2 max-w-[62ch] text-[14px]">
        Every project on Vercel, with live links, its Vercel dashboard and its GitHub repo. Last checked {data.updated}.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Total", all.length],
          ["Live", count("live")],
          ["Needs a check", count("check")],
          ["Paused", count("paused")],
        ].map(([label, value]) => (
          <div key={label} className="admin-tile">
            <p className="subtle text-[12px]">{label}</p>
            <p className="mt-1 text-[30px] leading-none font-bold tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      <nav aria-label="Groups" className="mt-6 flex flex-wrap gap-2">
        {groups.map((g) => (
          <a key={g.key} className="btn !h-8" href={`#${g.key}`}>
            {g.name} · {g.sites.length}
          </a>
        ))}
        <a className="btn !h-8" href={data.vercelTeam} target="_blank" rel="noopener">
          Vercel dashboard
        </a>
        <a className="btn !h-8" href={data.github} target="_blank" rel="noopener">
          GitHub
        </a>
      </nav>

      {groups.map((g) => (
        <section key={g.key} id={g.key} className="mt-10 scroll-mt-6" aria-labelledby={`h-${g.key}`}>
          <h2 id={`h-${g.key}`} className="h2">
            {g.name}
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {g.sites.map((s) => {
              const st = STATUS[s.status] ?? STATUS.live;
              return (
                <li key={s.vercel} className="admin-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="h3">{s.name}</h3>
                      <p className="subtle mt-0.5 text-[13px]">{s.what}</p>
                    </div>
                    <span className="shrink-0 rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ color: st.color, border: `1px solid ${st.color}` }}>
                      {st.label}
                    </span>
                  </div>
                  <ul className="mt-3 grid gap-1">
                    {s.urls.map((u) => (
                      <li key={u}>
                        <a className="text-[14px] font-semibold break-all underline underline-offset-4" href={u} target="_blank" rel="noopener">
                          {host(u)}
                        </a>
                      </li>
                    ))}
                  </ul>
                  {s.note ? <p className="muted mt-2 text-[13px]">{s.note}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a className="btn !h-8" href={`${data.vercelTeam}/${s.vercel}`} target="_blank" rel="noopener">
                      Vercel
                    </a>
                    {s.repo ? (
                      <a className="btn !h-8" href={`${data.github}/${s.repo}`} target="_blank" rel="noopener">
                        GitHub
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </AdminFrame>
  );
}
