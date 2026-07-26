import { createContext, useContext, useState } from "react";
import type { Asset } from "@shared/schema";

interface AssetContextType {
  selectedAsset: Asset | null;
  setSelectedAsset: (asset: Asset | null) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
}

const AssetContext = createContext<AssetContextType | undefined>(undefined);

export function AssetProvider({ children }: { children: React.ReactNode }) {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <AssetContext.Provider value={{ selectedAsset, setSelectedAsset, isModalOpen, setIsModalOpen }}>
      {children}
    </AssetContext.Provider>
  );
}

export function useAsset() {
  const context = useContext(AssetContext);
  if (context === undefined) {
    throw new Error("useAsset must be used within an AssetProvider");
  }
  return context;
}
