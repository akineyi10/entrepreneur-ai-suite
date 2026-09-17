import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { AssetDetailActions, AssetDetailTemplate } from "@/components/vault/AssetDetailTemplate";
import { ErrorState, LoadingBlock } from "@/components/state/DataStates";
import { assetQuery, assetsQuery } from "@/lib/queries/assets";

export const Route = createFileRoute("/_authenticated/vault/$assetId")({
  head: () => ({
    meta: [
      { title: "Asset — Master Asset Vault" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: AssetNotFound,
  component: AssetDetailPage,
});

function AssetNotFound() {
  return (
    <AppShell title="Asset not found" description="That asset ID is not in the vault.">
      <Button asChild className="rounded-xl">
        <Link to="/vault">Back to the vault</Link>
      </Button>
    </AppShell>
  );
}

function AssetDetailPage() {
  const { assetId } = Route.useParams();
  const assetResult = useQuery(assetQuery(assetId));
  const allAssets = useQuery(assetsQuery);

if (assetResult.isLoading) return <AppShell title="Loading asset" description="Preparing the resource."><LoadingBlock label="Loading asset" /></AppShell>;
  if (assetResult.error)
    return (
      <AppShell title="Asset" description="Something went wrong.">
        <ErrorState onRetry={() => void assetResult.refetch()} />
      </AppShell>
    );

  const asset = assetResult.data;
  if (!asset) return <AssetNotFound />;

  return (
    <AppShell
      title={asset.title}
      description={asset.subtitle}
      actions={<AssetDetailActions asset={asset} />}
    >
      <AssetDetailTemplate asset={asset} pool={allAssets.data ?? []} />
    </AppShell>
  );
}
