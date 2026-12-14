export function DemoNote({ children = 'À valider' }: { children?: React.ReactNode }) {
  return <span className="demo-note">{children}</span>;
}
