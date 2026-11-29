"use client";

import { useTranslations } from "next-intl";
import * as React from "react";

import { Button, Card, Chip, Select, TextField } from "@/components/ui";
import {
  CIRCLE_TITLE_MAX_LENGTH,
  type CircleType,
  validateCircleTitle,
} from "@/lib/circles";
import { SUPPORTED_UI_LANGUAGES } from "@/lib/onboarding";

export interface CreateCircleViewProps {
  readonly initialType?: CircleType;
  readonly onCreate?: (payload: {
    readonly type: CircleType;
    readonly title: string | null;
    readonly language: string;
  }) => void;
  readonly onCancel?: () => void;
  readonly stretch?: (text: string) => string;
}

/**
 * Start a Circle screen: choose open or private, optional title (max 40 chars)
 * and language (Spec 7.8, FR-GRP-1, FR-GRP-2, API #36).
 */
export function CreateCircleView({
  initialType = "open",
  onCreate,
  onCancel,
  stretch = (v) => v,
}: CreateCircleViewProps) {
  const tCircles = useTranslations("circles");
  const tLang = useTranslations("languages");
  const tCommon = useTranslations("common");

  const [type, setType] = React.useState<CircleType>(initialType);
  const [title, setTitle] = React.useState("");
  const [language, setLanguage] = React.useState("en");
  const [titleError, setTitleError] = React.useState<string | null>(null);

  const languageOptions = React.useMemo(
    () =>
      SUPPORTED_UI_LANGUAGES.map((code) => ({
        value: code,
        label: tLang(code),
      })),
    [tLang],
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const check = validateCircleTitle(title);
    if (!check.valid) {
      setTitleError(
        tCircles("create.titleTooLong", { max: CIRCLE_TITLE_MAX_LENGTH }),
      );
      return;
    }
    setTitleError(null);
    onCreate?.({
      type,
      title: check.normalized,
      language,
    });
  };

  return (
    <Card elevated className="mx-auto flex w-full max-w-lg flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-ink break-words">
          {stretch(tCircles("create.title"))}
        </h1>
        <p className="text-sm text-ink-secondary break-words">
          {stretch(tCircles("create.subtitle"))}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="text-sm font-semibold text-ink break-words">
            {stretch(tCircles("create.typeLabel"))}
          </legend>
          <div className="flex flex-wrap gap-2">
            <Chip selected={type === "open"} onClick={() => setType("open")}>
              {stretch(tCircles("types.open"))}
            </Chip>
            <Chip
              selected={type === "private"}
              onClick={() => setType("private")}
            >
              {stretch(tCircles("types.private"))}
            </Chip>
          </div>
          <p className="rounded-[var(--radius-control)] border border-line bg-surface-sunken p-3 text-xs leading-relaxed text-ink-secondary break-words">
            {stretch(
              type === "open"
                ? tCircles("create.openHint")
                : tCircles("create.privateHint"),
            )}
          </p>
        </fieldset>

        <TextField
          label={stretch(tCircles("create.titleLabel"))}
          placeholder={tCircles("create.titlePlaceholder")}
          hint={stretch(
            tCircles("create.titleHint", { max: CIRCLE_TITLE_MAX_LENGTH }),
          )}
          maxLength={CIRCLE_TITLE_MAX_LENGTH}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError(null);
          }}
          error={titleError ? stretch(titleError) : undefined}
        />

        <Select
          label={stretch(tCircles("create.languageLabel"))}
          options={languageOptions}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        />

        <div className="flex flex-col gap-2.5 border-t border-line pt-4">
          <Button type="submit" variant="primary" fullWidth>
            {stretch(tCircles("create.submitButton"))}
          </Button>
          {onCancel ? (
            <Button type="button" variant="quiet" fullWidth onClick={onCancel}>
              {tCommon("cancel")}
            </Button>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
