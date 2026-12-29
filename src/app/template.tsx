/** Next.js makes a new one of these for every page, so each page comes in with a small move instead of a hard cut. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
