import { useRouter } from "next/router";
import dynamic from "next/dynamic";

const VaultPanel = dynamic(() => import("../components/VaultPanel"), { ssr: false });

export default function VaultPage() {
  const router = useRouter();
  const { email, passphrase } = router.query;

  if (!email || !passphrase) {
    return <div>Missing authentication info</div>;
  }

  return <VaultPanel email={email as string} passphrase={passphrase as string} />;
}
