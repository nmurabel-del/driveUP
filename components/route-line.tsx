/** Signature de Drive Up : le trait d'itinéraire, du départ au retour. */
export const RouteLine = ({ className = "" }: { className?: string }) => (
  <span aria-hidden className={`flex items-center ${className}`}>
    <span className="size-2.5 shrink-0 rounded-full bg-accent" /><span className="h-0.5 flex-1 bg-accent" /><span className="size-2.5 shrink-0 rounded-full border-2 border-accent bg-white" />
  </span>
);
