"use client";

import { useState } from "react";

import { Field, FieldError, SELECT_CLASS } from "@/components/auth/form-parts";
import { Label } from "@/components/ui/label";
import {
  OTHER_PROGRAMME,
  programmesFor,
  UNIVERSITIES,
} from "@/lib/auth/constants";

export type UniversityProgrammeValues = {
  university?: string;
  degreeProgramme?: string;
  degreeProgrammeOther?: string;
};

/**
 * University + degree programme (both required). The programme list depends on
 * the university; "Other" shows a text box for a programme that isn't listed.
 * The server validates the same rules (src/lib/auth/validation.ts).
 */
export function UniversityProgrammeFields({
  defaults,
  errors,
}: {
  defaults?: UniversityProgrammeValues;
  errors?: Record<string, string[] | undefined>;
}) {
  const [university, setUniversity] = useState(defaults?.university ?? "");
  const [programme, setProgramme] = useState(defaults?.degreeProgramme ?? "");
  const programmes = programmesFor(university);
  const uniErrors = errors?.university;
  const progErrors = errors?.degreeProgramme;

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="university">University</Label>
        <select
          id="university"
          name="university"
          required
          defaultValue={defaults?.university ?? ""}
          onChange={(e) => {
            setUniversity(e.target.value);
            // Keep "Other" (and its typed text); a listed programme may not exist at the new university.
            if (!programmesFor(e.target.value).includes(programme)) {
              setProgramme(programme === OTHER_PROGRAMME ? programme : "");
            }
          }}
          aria-invalid={uniErrors?.length ? true : undefined}
          aria-describedby={uniErrors?.length ? "university-error" : undefined}
          className={SELECT_CLASS}
        >
          <option value="" disabled>
            Select your university
          </option>
          {UNIVERSITIES.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <FieldError id="university-error" errors={uniErrors} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="degreeProgramme">Degree programme</Label>
        <select
          // Uncontrolled (React resets forms after an action, which would move a
          // controlled select to its first option). Remounted when the university
          // changes so it shows the programme kept in state.
          key={university}
          id="degreeProgramme"
          name="degreeProgramme"
          required
          disabled={!university}
          defaultValue={programme}
          onChange={(e) => setProgramme(e.target.value)}
          aria-invalid={progErrors?.length ? true : undefined}
          aria-describedby={
            progErrors?.length
              ? "degreeProgramme-error"
              : !university
                ? "degreeProgramme-hint"
                : undefined
          }
          className={SELECT_CLASS}
        >
          <option value="" disabled>
            {university
              ? "Select your degree programme"
              : "Choose your university first"}
          </option>
          {programmes.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
          {university && (
            <option value={OTHER_PROGRAMME}>Other (type it below)</option>
          )}
        </select>
        {!university && !progErrors?.length && (
          <p
            id="degreeProgramme-hint"
            className="text-xs text-muted-foreground"
          >
            The list depends on your university.
          </p>
        )}
        <FieldError id="degreeProgramme-error" errors={progErrors} />
      </div>

      {university && programme === OTHER_PROGRAMME && (
        <Field
          label="Your degree programme"
          name="degreeProgrammeOther"
          required
          maxLength={100}
          placeholder="e.g. BSc in Computer Science"
          defaultValue={defaults?.degreeProgrammeOther}
          errors={errors?.degreeProgrammeOther}
        />
      )}
    </>
  );
}
