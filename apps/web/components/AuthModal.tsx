import { AuthForm } from "@/components/AuthForm";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useReturnFocus } from "@/hooks/useReturnFocus";

export type AuthMode = "signin" | "signup";

type AuthModalProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
};

// Sign in / create account popup
export function AuthModal({ mode, onModeChange, onClose }: AuthModalProps) {
  const isSignin = mode === "signin";
  const returnFocus = useReturnFocus();

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        onCloseAutoFocus={returnFocus}
        className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto sm:max-w-md sm:p-8"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-wide text-2xl">{isSignin ? "Sign in" : "Create account"}</DialogTitle>
          <DialogDescription>
            {isSignin ? "See how your websites are doing." : "Start checking your websites."}
          </DialogDescription>
        </DialogHeader>
        <AuthForm isSignin={isSignin} onSwitch={() => onModeChange(isSignin ? "signup" : "signin")} />
      </DialogContent>
    </Dialog>
  );
}
