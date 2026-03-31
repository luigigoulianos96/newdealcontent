interface AssetItem {
  _id: string;
  url: string;
  type: 'image' | 'video';
  createdAt: string;
}

interface AssetGalleryProps {
  assets: AssetItem[];
  onDelete: (assetId: string) => void;
  deletingAssetId?: string;
}

export function AssetGallery({ assets, onDelete, deletingAssetId }: AssetGalleryProps) {
  if (assets.length === 0) {
    return <p className="text-sm text-slate-500">No assets uploaded yet.</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {assets.map((asset) => (
        <div key={asset._id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {asset.type === 'video' ? (
            <video src={asset.url} controls className="h-40 w-full bg-black object-cover" />
          ) : (
            <img src={asset.url} alt="Task asset" className="h-40 w-full object-cover" />
          )}
          <div className="flex items-center justify-between gap-2 p-2">
            <div className="text-xs text-slate-500">
              Uploaded {new Date(asset.createdAt).toLocaleString()}
            </div>
            <button
              type="button"
              onClick={() => onDelete(asset._id)}
              disabled={deletingAssetId === asset._id}
              className="rounded-md border border-rose-300 bg-white px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingAssetId === asset._id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
