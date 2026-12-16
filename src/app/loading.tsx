export default function Loading() {
  return (
    <main className="page">
      <div className="container game-skeleton" aria-busy="true" aria-label="Carregando">
        <div className="skeleton skeleton--eyebrow" />
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--board" />
      </div>
    </main>
  );
}
