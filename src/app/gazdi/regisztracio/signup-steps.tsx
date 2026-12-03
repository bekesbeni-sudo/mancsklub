"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/owner-icons";
import { OwnerLoader } from "@/components/owner-loader";
import { t } from "@/messages";
import { signUp } from "../actions";

type Species = "dog" | "cat";

const STEPS = 3;
// How long the "building the profile" screen shows before the app opens.
const WELCOME_MS = 1800;

// One question per screen: species, the pet's name, then the account. Answers stay in the page until the
// last step, so going back loses nothing.
export function SignupSteps() {
  const s = t.portal.owner.signup;
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [species, setSpecies] = useState<Species | null>(null);
  const [petName, setPetName] = useState("");
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    router.prefetch("/gazdi");
    const timer = setTimeout(() => router.replace("/gazdi"), WELCOME_MS);
    return () => clearTimeout(timer);
  }, [done, router]);

  if (done) return <OwnerLoader label={t.portal.owner.loader.building(petName.trim())} />;

  const pickSpecies = (value: Species) => {
    setSpecies(value);
    setStep(1);
  };

  const submit = (form: FormData) => {
    setError(null);
    start(async () => {
      const result = await signUp({
        species: species ?? "",
        petName,
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        privacy: form.get("privacy") === "on" ? "on" : "",
      });
      if (result.ok) return setDone(true);
      setError({ message: result.message, field: result.field });
      if (result.field === "species") setStep(0);
      if (result.field === "petName") setStep(1);
    });
  };

  return (
    <div className="mk-o-signup">
      <header className="mk-o-signup__bar">
        {step === 0 ? (
          <Link href="/gazdi/udv" className="mk-o-signup__back" aria-label={s.back}>
            <Icon name="back" size={22} />
          </Link>
        ) : (
          <button type="button" className="mk-o-signup__back" aria-label={s.back} onClick={() => setStep(step - 1)}>
            <Icon name="back" size={22} />
          </button>
        )}
        <div className="mk-o-signup__progress" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step + 1} aria-valuetext={s.progress(step + 1, STEPS)}>
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={i <= step ? "is-on" : undefined} />
          ))}
        </div>
      </header>

      {step === 0 && (
        <section className="mk-o-signup__step" key="species">
          <h1 className="mk-o-signup__title">{s.speciesTitle}</h1>
          <p className="mk-o-signup__lead">{s.speciesLead}</p>
          <div className="mk-o-signup__species">
            {(["dog", "cat"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={`mk-o-signup__tile${species === value ? " is-on" : ""}`}
                aria-pressed={species === value}
                onClick={() => pickSpecies(value)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.photos[value]} alt="" />
                <span>{s[value]}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && species && (
        <form
          className="mk-o-signup__step"
          key="name"
          onSubmit={(event) => {
            event.preventDefault();
            if (petName.trim()) setStep(2);
          }}
        >
          <span className="mk-o-signup__avatar" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.photos[species]} alt="" />
          </span>
          <h1 className="mk-o-signup__title">
            {s.nameTitle[species]}
          </h1>
          <label className="mk-o-signup__field">
            <span className="sr-only">{s.nameLabel}</span>
            <input
              className="mk-o-signup__big"
              // The keyboard opens at once: this screen is only this one question.
              autoFocus
              value={petName}
              onChange={(event) => setPetName(event.target.value)}
              maxLength={30}
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="next"
              placeholder={s.nameLabel}
              aria-invalid={error?.field === "petName" || undefined}
              required
            />
          </label>
          <p className="mk-o-signup__hello" aria-live="polite">
            {petName.trim() ? s.nameHello(petName.trim()) : " "}
          </p>
          {error?.field === "petName" && <p className="mk-o-signup__error">{error.message}</p>}
          <button type="submit" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block" disabled={!petName.trim()}>
            {s.next}
          </button>
        </form>
      )}

      {step === 2 && (
        <form
          className="mk-o-signup__step"
          key="account"
          // Not a form action: React empties the fields after one, and an error must keep what was typed.
          onSubmit={(event) => {
            event.preventDefault();
            submit(new FormData(event.currentTarget));
          }}
        >
          <h1 className="mk-o-signup__title">
            {s.accountTitle}
          </h1>
          <p className="mk-o-signup__lead">{s.accountLead}</p>
          <div className="mk-o-signup__fields">
            <label className="mk-label">
              {s.fullName}
              <input className="mk-input" name="fullName" autoComplete="name" autoCapitalize="words" maxLength={120} required autoFocus />
            </label>
            <label className="mk-label">
              {s.email}
              <input
                className="mk-input"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                maxLength={254}
                required
                aria-invalid={error?.field === "email" || undefined}
              />
            </label>
            <label className="mk-label">
              {s.password}
              <input className="mk-input" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required aria-describedby="signup-password-hint" />
              <span id="signup-password-hint" className="mk-o-signup__hint">
                {s.passwordHint}
              </span>
            </label>
            <label className="mk-o-signup__check">
              <input type="checkbox" name="privacy" required />
              <span>
                {t.forms.privacyBefore}
                <Link href="/adatvedelem" target="_blank" className="mk-o-link">
                  {t.forms.privacyLink}
                </Link>
                {t.forms.privacyAfter}
              </span>
            </label>
          </div>
          {error && error.field !== "petName" && (
            <p className="mk-o-signup__error" role="alert">
              {error.message}
              {error.field === "email" && (
                <>
                  {" "}
                  <Link href="/gazdi/belepes" className="mk-o-link">
                    {s.login}
                  </Link>
                </>
              )}
            </p>
          )}
          <button type="submit" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block" disabled={pending}>
            {pending ? s.sending : s.submit}
          </button>
        </form>
      )}

      <p className="mk-o-signup__foot">
        {s.haveAccount}{" "}
        <Link href="/gazdi/belepes" className="mk-o-link">
          {s.login}
        </Link>
      </p>
    </div>
  );
}
