import { Link, Navigate } from "react-router";
import { useCustomerAuth } from "../../app/CustomerAuthProvider";
import { Button, EmptyState, ErrorState, ListSkeleton, StatusBadge } from "../../components/ui/ui";
import { useMyBookings } from "../../hooks/queries";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { errorMessage } from "../../lib/errors";
import { formatClock, formatDateLong } from "../../lib/format";

export default function MyBookingsPage() {
  useDocumentTitle("My bookings");
  const { account, status, logout } = useCustomerAuth();
  const q = useMyBookings(status === "authed");

  if (status === "loading") return <ListSkeleton rows={3} />;
  if (status === "anon" || !account) return <Navigate to="/account/login?next=%2Faccount" replace />;

  return (
    <div className="flex flex-col gap-5">
      <h1>My bookings</h1>
      <dl className="border-2 border-ink bg-paper p-4">
        <dt className="text-moss">Name</dt><dd className="mb-2 font-semibold">{account.name}</dd>
        <dt className="text-moss">Phone</dt><dd className="mb-2 font-semibold">{account.phone}</dd>
        <dt className="text-moss">Email</dt><dd className="font-semibold">{account.email}</dd>
        <dd className="mt-3 text-moss">Your name, phone and email are fixed. If one is wrong, contact the shop.</dd>
      </dl>
      {q.isPending ? <ListSkeleton rows={3} /> : null}
      {q.isError ? <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} /> : null}
      {q.data && q.data.length === 0 ? <EmptyState title="No bookings yet">When you book a time, it shows up here.</EmptyState> : null}
      <ul className="flex flex-col gap-3">
        {q.data?.map((b) => (
          <li key={b.id}>
            <Link to={`/booking/${b.manageToken}`} className="flex flex-col gap-1 border-2 border-ink bg-paper p-4">
              <span className="font-display text-xl font-bold">{formatDateLong(b.date)}, {formatClock(b.startTime)}</span>
              <span>{b.serviceName} with {b.staffName} at {b.businessName}</span>
              <span><StatusBadge status={b.status} /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div><Button variant="secondary" onClick={logout}>Log out</Button></div>
    </div>
  );
}
