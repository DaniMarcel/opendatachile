import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container prose">
      <span className="section-kicker">Error 404</span>
      <h1>Página o comuna no encontrada</h1>
      <p className="lead-capsule">
        La ruta solicitada no existe en OpenDataChile. Puedes buscar cualquiera de las 346
        comunas de Chile, consultar las 16 regiones o explorar los servicios de urgencia MINSAL
        DEIS.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
        <Link href="/" className="btn btn-primary">
          Volver al inicio
        </Link>
        <Link href="/comunas" className="btn btn-outline">
          Directorio de 346 Comunas
        </Link>
        <Link href="/urgencias" className="btn btn-accent">
          Urgencias 24h (DEIS)
        </Link>
      </div>
    </div>
  );
}
