export type DocStatus = "pending" | "done" | "exported";

const STATUS_LABEL: Record<DocStatus, string> = {
  pending: "ke kontrole",
  done: "zpracováno",
  exported: "v Pohodě",
};

const STATUS_CLASS: Record<DocStatus, string> = {
  pending: "pill pending",
  done: "pill done",
  exported: "pill exported",
};

export function DocRow({
  vendor,
  due,
  amount,
  status,
  unpaid,
  onClick,
}: {
  vendor: string;
  due: string;
  amount: string;
  status: DocStatus;
  unpaid?: boolean;
  onClick?: () => void;
}) {
  return (
    <div className="doc-row" onClick={onClick}>
      <span className="due">{due}</span>
      <span className="vendor">{vendor}</span>
      <span className="amount">{amount}</span>
      <div className="stav-cell">
        <span className={STATUS_CLASS[status]}>{STATUS_LABEL[status]}</span>
        {unpaid && <span className="pill unpaid">nezaplaceno</span>}
      </div>
    </div>
  );
}

export function DocsHead({ typ }: { typ?: "faktura" | "uctenka" }) {
  return (
    <div className="docs-head">
      {typ === "uctenka" ? (
        <span data-tooltip="Datum">DAT.</span>
      ) : (
        <span data-tooltip="Splatnost">SPL.</span>
      )}
      <span>Dodavatel</span>
      <span>Částka</span>
      <span>Stav</span>
    </div>
  );
}
