import { Button } from "@/src/components/common/Button";
import GoogleIcon from "@/src/components/icons/google-icon";

type GoogleButtonProps = {
  onClick: () => void;
  loading?: boolean;
};

export default function GoogleButton({
  onClick,
  loading = false,
}: GoogleButtonProps) {
  return (
    <Button
      variant="outline"
      size="lg"
      fullWidth
      onClick={onClick}
      loading={loading}
      className="hover:border-primary hover:text-primary"
    >
      <GoogleIcon />
      {loading ? "در حال انتقال به گوگل…" : "ادامه با گوگل"}
    </Button>
  );
}
