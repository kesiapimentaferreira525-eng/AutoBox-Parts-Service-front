import type { StatusOrdemServico } from "../../types/domain.types";
import { STATUS_LABEL } from "../../features/work-orders/statusTransitions";
export default function StatusBadge({ status }: { status: StatusOrdemServico }) {
  return <span className={`badge st-${status.toLowerCase()}`}>{STATUS_LABEL[status]}</span>;
}
