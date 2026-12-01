import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useCustomerAuth } from "../../app/CustomerAuthProvider";
import { LoginPrompt } from "../../components/public/LoginPrompt";
import { Button, EmptyState, ErrorState, ListSkeleton, SelectField, Skeleton } from "../../components/ui/ui";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useJoinQueue, usePublicBusiness } from "../../hooks/queries";
import { errorMessage } from "../../lib/errors";
import { formatDuration, formatNaira } from "../../lib/format";

export function JoinQueuePage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const q = usePublicBusiness(slug);
  const join = useJoinQueue(slug);
  const { account, status } = useCustomerAuth();
  useDocumentTitle("Join the queue");
  const [serviceId, setServiceId] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (q.isPending) return <ListSkeleton rows={3} />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;
  const { business, services } = q.data;
  if (services.length === 0) return <EmptyState title="Queue not available">This shop has not added services yet.</EmptyState>;

  async function onJoin(): Promise<void> {
    if (!serviceId) { setError("Choose a service."); return; }
    setError(null);
    try { const res = await join.mutateAsync({ serviceId: Number(serviceId) }); navigate(`/queue/${res.token}`); }
    catch (err: unknown) { setError(errorMessage(err)); }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1>Join the queue at {business.name}</h1>
      <p className="text-moss">Wait where you like. This page tells you when you are close. Want a fixed time instead? <Link className="font-bold text-bottle underline" to={`/b/${slug}/book`}>Book a time</Link></p>
      {status === "loading" ? <Skeleton className="h-40 w-full" /> : account ? (
        <div className="flex flex-col gap-4">
          <p className="border-2 border-ink bg-paper p-3">Joining as <span className="font-semibold">{account.name}</span>, {account.phone}.</p>
          <SelectField label="Service" value={serviceId} onChange={(e) => setServiceId(e.target.value)} error={error ?? undefined}>
            <option value="">Choose a service</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}, {formatDuration(s.durationMinutes)}, {formatNaira(s.priceMinor)}</option>)}
          </SelectField>
          <Button block onClick={() => void onJoin()} disabled={join.isPending}>{join.isPending ? "Joining" : "Join the queue"}</Button>
        </div>
      ) : <LoginPrompt action="join the queue" />}
    </div>
  );
}
