// Astro hands children to React as rendered HTML, so the text comes in as a prop
// and React's own LineSet reads the brackets, exactly as in a React app.
import { LineSet } from "lineset/react";

export default function ReactDemo({ text, className }: { text: string; className?: string }) {
  return <LineSet className={className}>{text}</LineSet>;
}
