import Link from "next/link";
import { Fragment } from "react";
import { parseRichText, type Inline } from "@/lib/rich-text";

function Nodes({ nodes, linkClassName }: { nodes: Inline[]; linkClassName: string }) {
  return nodes.map((n, i) => {
    switch (n.type) {
      case "text":
        return <Fragment key={i}>{n.value}</Fragment>;
      case "strong":
        return (
          <strong key={i} className="font-semibold">
            <Nodes nodes={n.children} linkClassName={linkClassName} />
          </strong>
        );
      case "em":
        return (
          <em key={i}>
            <Nodes nodes={n.children} linkClassName={linkClassName} />
          </em>
        );
      case "link": {
        const children = <Nodes nodes={n.children} linkClassName={linkClassName} />;
        return n.href.startsWith("/") || n.href.startsWith("#") ? (
          <Link key={i} href={n.href} className={linkClassName}>
            {children}
          </Link>
        ) : (
          <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            {children}
          </a>
        );
      }
    }
  });
}

/**
 * Renders the Markdown subset from lib/rich-text as React elements.
 * Typography (size/colour) comes from `className` on the wrapper.
 */
export function RichText({
  text,
  className = "",
  linkClassName = "underline underline-offset-4 hover:text-primary",
}: {
  text: string;
  className?: string;
  linkClassName?: string;
}) {
  const blocks = parseRichText(text);
  if (!blocks.length) return null;
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {blocks.map((b, i) =>
        b.type === "p" ? (
          <p key={i}>
            {b.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Nodes nodes={line} linkClassName={linkClassName} />
              </Fragment>
            ))}
          </p>
        ) : (
          <ul key={i} className="flex list-disc flex-col gap-1 pl-5">
            {b.items.map((item, j) => (
              <li key={j}>
                <Nodes nodes={item} linkClassName={linkClassName} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
