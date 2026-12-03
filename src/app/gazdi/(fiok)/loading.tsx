import { OwnerLoader } from "@/components/owner-loader";

// Inside the app frame (tab bar stays), the paw animation while a page loads.
export default function OwnerPageLoading() {
  return (
    <div className="mk-o-loader--inline">
      <OwnerLoader />
    </div>
  );
}
