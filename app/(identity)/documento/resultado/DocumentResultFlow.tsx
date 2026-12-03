"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { DocumentResultPanel } from "@/components/organisms/DocumentResultPanel";
import { identityNav } from "@/components/organisms/identityNav";
import type { DocumentVerdict } from "@/lib/domain/identity/document.vo";
import {
  DOCUMENT_BACK_TO_UPLOAD,
  DOCUMENT_DESCRIPTION,
  DOCUMENT_EXPIRED_DOC,
  DOCUMENT_MATCH_DETAIL,
  DOCUMENT_MATCH_TITLE,
  DOCUMENT_MISMATCH,
  DOCUMENT_NO_EXAMINATION,
  DOCUMENT_REEXAMINE,
  DOCUMENT_REEXAMINED,
  DOCUMENT_REEXAMINE_FAILED,
  DOCUMENT_REFRESH,
  DOCUMENT_TITLE,
  DOCUMENT_UNDER_REVIEW,
  DOCUMENT_UNREADABLE_BLURRY,
  DOCUMENT_UNREADABLE_CROPPED,
  DOCUMENT_UNREADABLE_GLARE,
  DOCUMENT_UNREADABLE_WRONG_TYPE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { requestReexamination } from "./actions";

const VERDICT_DETAIL: Record<Exclude<DocumentVerdict, "MATCH">, string> = {
  UNDER_REVIEW: DOCUMENT_UNDER_REVIEW,
  MISMATCH: DOCUMENT_MISMATCH,
  EXPIRED_DOCUMENT: DOCUMENT_EXPIRED_DOC,
  UNREADABLE_BLURRY: DOCUMENT_UNREADABLE_BLURRY,
  UNREADABLE_GLARE: DOCUMENT_UNREADABLE_GLARE,
  UNREADABLE_CROPPED: DOCUMENT_UNREADABLE_CROPPED,
  UNREADABLE_WRONG_TYPE: DOCUMENT_UNREADABLE_WRONG_TYPE,
};

function toneFor(
  verdict: DocumentVerdict,
): "success" | "warning" | "danger" | "neutral" {
  if (verdict === "MATCH") return "success";
  if (verdict === "MISMATCH") return "danger";
  return "warning";
}

/**
 * Resultado del examen documental con reexamen vinculado (UC4). El examen
 * anterior viaja por historia (`latestExamination`); el reexamen crea un
 * examen nuevo vinculado y lo examina de inmediato.
 */
export function DocumentResultFlow({
  examination,
  proposal,
}: {
  examination: { examinationId: string; verdict: DocumentVerdict } | null;
  documentRef?: string;
  proposal?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reexamine(examinationId: string) {
    setPending(true);
    setNotice(null);
    setError(null);
    const outcome = await requestReexamination(examinationId);
    setPending(false);
    if (outcome.ok) {
      setNotice(DOCUMENT_REEXAMINED);
      router.refresh();
      return;
    }
    setError(DOCUMENT_REEXAMINE_FAILED);
  }

  if (!examination) {
    return (
      <IdentityTemplate
        title={DOCUMENT_TITLE}
        description={DOCUMENT_DESCRIPTION}
        nav={identityNav("identity")}
      >
        <DocumentResultPanel
          statusTone="neutral"
          statusLabel={DOCUMENT_TITLE}
          lines={[DOCUMENT_NO_EXAMINATION]}
          noticeTitle={DOCUMENT_TITLE}
          noticeDetail={DOCUMENT_NO_EXAMINATION}
          noticeTone="info"
          history={[]}
          actionLabel={DOCUMENT_BACK_TO_UPLOAD}
          onContinue={() => router.push(routes.documento({ proposal }))}
        />
      </IdentityTemplate>
    );
  }

  const { verdict, examinationId } = examination;

  if (verdict === "MATCH") {
    return (
      <IdentityTemplate
        title={DOCUMENT_TITLE}
        description={DOCUMENT_DESCRIPTION}
        nav={identityNav("identity")}
      >
        <DocumentResultPanel
          statusTone="success"
          statusLabel="Coincide"
          lines={[DOCUMENT_MATCH_TITLE, DOCUMENT_MATCH_DETAIL]}
          noticeTitle={DOCUMENT_MATCH_TITLE}
          noticeDetail={DOCUMENT_MATCH_DETAIL}
          noticeTone="success"
          history={[
            { actor: "Sistema", occurredAt: "Hoy", reason: "Validó anverso y reverso." },
            { actor: "Sistema", occurredAt: "Hoy", reason: "Comparó su rostro con el documento." },
          ]}
          onContinue={() => router.push(routes.biometria({ proposal }))}
        />
      </IdentityTemplate>
    );
  }

  if (verdict === "UNDER_REVIEW") {
    return (
      <IdentityTemplate
        title={DOCUMENT_TITLE}
        description={DOCUMENT_DESCRIPTION}
        nav={identityNav("identity")}
      >
        <DocumentResultPanel
          statusTone="warning"
          statusLabel={DOCUMENT_TITLE}
          lines={[DOCUMENT_UNDER_REVIEW]}
          noticeTitle={DOCUMENT_TITLE}
          noticeDetail={DOCUMENT_UNDER_REVIEW}
          noticeTone="info"
          history={[]}
          actionLabel={DOCUMENT_REFRESH}
          onContinue={() => router.refresh()}
        />
        {notice && (
          <p role="status" className="mt-3 text-sm text-success">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
      </IdentityTemplate>
    );
  }

  if (verdict === "EXPIRED_DOCUMENT") {
    return (
      <IdentityTemplate
        title={DOCUMENT_TITLE}
        description={DOCUMENT_DESCRIPTION}
        nav={identityNav("identity")}
      >
        <DocumentResultPanel
          statusTone="warning"
          statusLabel={DOCUMENT_TITLE}
          lines={[DOCUMENT_EXPIRED_DOC]}
          noticeTitle={DOCUMENT_TITLE}
          noticeDetail={DOCUMENT_EXPIRED_DOC}
          noticeTone="warning"
          history={[]}
          actionLabel={DOCUMENT_BACK_TO_UPLOAD}
          onContinue={() => router.push(routes.documento({ proposal }))}
        />
      </IdentityTemplate>
    );
  }

  return (
    <IdentityTemplate
      title={DOCUMENT_TITLE}
      description={DOCUMENT_DESCRIPTION}
      nav={identityNav("identity")}
    >
      <DocumentResultPanel
        statusTone={toneFor(verdict)}
        statusLabel={DOCUMENT_TITLE}
        lines={[VERDICT_DETAIL[verdict]]}
        noticeTitle={DOCUMENT_TITLE}
        noticeDetail={VERDICT_DETAIL[verdict]}
        noticeTone={toneFor(verdict) === "danger" ? "danger" : "warning"}
        history={[]}
        actionLabel={DOCUMENT_REEXAMINE}
        actionPending={pending}
        onContinue={() => void reexamine(examinationId)}
      />
      {notice && (
        <p role="status" className="mt-3 text-sm text-success">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </IdentityTemplate>
  );
}
