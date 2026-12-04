import type { ReactNode } from "react";

/** Labelled property row in the editor's properties panel. */
export default function Prop({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <div className="prop">
      <div className="propHead">
        <b>{label}</b>
        <span>{value}</span>
      </div>
      {children}
    </div>
  );
}
