import WriteCtaButton from "./write-cta-button";

export default function WriteCta() {
  return (
    <section className="flex flex-col items-center justify-between gap-6 rounded-card border border-border bg-surface-muted p-featured text-center sm:flex-row sm:text-start">
      <p className="text-body-lg font-medium text-foreground">
        اگر شما نیز در پی خلق نوشته‌هایی عمیق و ماندگار هستید، با ما همراه شوید.
      </p>

      <WriteCtaButton />
    </section>
  );
}
