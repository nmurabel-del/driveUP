"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap pt-14"><h1 className="text-3xl">La page n’a pas pu s’afficher</h1>
      <p className="mb-6 mt-3 text-second">Le problème vient de notre côté. Réessayez dans un instant.</p>
      <button className="btn btn-main" onClick={reset}>Réessayer</button></div>
  );
}
