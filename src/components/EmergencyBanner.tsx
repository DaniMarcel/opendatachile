import styles from "./EmergencyBanner.module.css";

export function EmergencyBanner() {
  return (
    <section className={styles.banner} aria-label="Teléfonos de emergencia médica en Chile">
      <p className={styles.text}>
        <span className={styles.title}>Emergencia médica vital:</span> llama de inmediato al{" "}
        <strong>SAMU 131</strong>. Para orientación sanitaria oficial 24/7 sin costo de
        consulta, comunícate con <strong>Salud Responde</strong> del Ministerio de Salud.
      </p>
      <div className={styles.actions}>
        <a href="tel:131" className={`${styles.phoneBtn} ${styles.samu}`}>
          SAMU 131
        </a>
        <a
          href="tel:6003607777"
          className={`${styles.phoneBtn} ${styles.saludResponde}`}
        >
          Salud Responde 600 360 7777
        </a>
      </div>
    </section>
  );
}
