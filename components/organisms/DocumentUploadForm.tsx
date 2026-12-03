"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { ConsentCheckbox } from "@/components/atoms/ConsentCheckbox";
import { Select } from "@/components/atoms/Select";
import { Notice } from "@/components/molecules/Notice";
import { setDniPreview } from "@/lib/ui/capture-tray";
import type { DocumentType } from "@/lib/domain/identity/document.vo";
import {
  DOCUMENT_BACK_TITLE,
  DOCUMENT_CONSENT,
  DOCUMENT_FRONT_TITLE,
  DOCUMENT_NAME_HINT,
  DOCUMENT_NOTICE_DETAIL,
  DOCUMENT_NOTICE_TITLE,
  DOCUMENT_NO_FILE,
  DOCUMENT_SELFIE_TITLE,
  DOCUMENT_SUBMIT,
  DOCUMENT_TYPE_LABEL,
  DOCUMENT_UPLOAD,
} from "@/lib/ui/copy";

type DocumentUploadFormProps = {
  pending?: boolean;
  serverError?: string | null;
  onSubmit: (input: {
    documentType: DocumentType;
    consent: boolean;
    frontName: string;
    backName: string;
    selfieName: string;
  }) => void;
};

function FileSlot({
  title,
  slot,
  fileName,
  onPick,
}: {
  title: string;
  slot: "front" | "back" | "selfie";
  fileName: string | null;
  onPick: (slot: "front" | "back" | "selfie", file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-5 shadow-card">
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      <p className="text-sm text-text-secondary">{fileName ?? "Sin archivo"}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={title}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(slot, file);
        }}
      />
      <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
        {DOCUMENT_UPLOAD}
      </Button>
    </div>
  );
}

export function DocumentUploadForm({ pending, serverError, onSubmit }: DocumentUploadFormProps) {
  const [documentType, setDocumentType] = useState<DocumentType>("DNI");
  const [names, setNames] = useState<{ front: string | null; back: string | null; selfie: string | null }>({
    front: null,
    back: null,
    selfie: null,
  });
  const [missing, setMissing] = useState(false);
  const [consent, setConsent] = useState(false);

  function pick(slot: "front" | "back" | "selfie", file: File) {
    setNames((prev) => ({ ...prev, [slot]: file.name }));
    setMissing(false);
    if (slot === "front") {
      setDniPreview(URL.createObjectURL(file));
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!names.front || !names.back || !names.selfie) {
          setMissing(true);
          return;
        }
        onSubmit({
          documentType,
          consent,
          frontName: names.front,
          backName: names.back,
          selfieName: names.selfie,
        });
      }}
      className="flex w-full flex-col gap-[var(--spacing-form-gap)]"
      noValidate
    >
      <Notice tone="info" title={DOCUMENT_NOTICE_TITLE} detail={DOCUMENT_NOTICE_DETAIL} />
      <p className="text-xs text-text-secondary">{DOCUMENT_NAME_HINT}</p>
      <Select
        id="document-type"
        label={DOCUMENT_TYPE_LABEL}
        value={documentType}
        onChange={(e) => setDocumentType(e.target.value as DocumentType)}
      >
        <option value="DNI">DNI</option>
        <option value="CE">Carné de extranjería</option>
        <option value="PASSPORT">Pasaporte</option>
      </Select>
      <div className="grid w-full grid-cols-1 gap-[var(--spacing-form-gap)] md:grid-cols-2 xl:grid-cols-3">
        <FileSlot title={DOCUMENT_FRONT_TITLE} slot="front" fileName={names.front} onPick={pick} />
        <FileSlot title={DOCUMENT_BACK_TITLE} slot="back" fileName={names.back} onPick={pick} />
        <FileSlot title={DOCUMENT_SELFIE_TITLE} slot="selfie" fileName={names.selfie} onPick={pick} />
      </div>
      <ConsentCheckbox
        id="document-consent"
        checked={consent}
        description={DOCUMENT_CONSENT}
        onChange={setConsent}
      />
      {missing && (
        <p role="alert" className="text-sm text-danger">
          {DOCUMENT_NO_FILE}
        </p>
      )}
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={pending}>
        {DOCUMENT_SUBMIT}
      </Button>
    </form>
  );
}
