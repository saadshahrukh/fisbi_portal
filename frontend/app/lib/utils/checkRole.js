import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { decryptData } from "@/app/lib/services/crypto";
import { LoginPage } from "@/app/login/page";

const checkRole = (WrappedComponent, allowedRoles) => {
  const RoleChecker = (props) => {
    const router = useRouter();

    useEffect(() => {
      const checkUserRole = async () => {
        if (!localStorage.getItem("authToken")) {
          router.push("/login");
          return;
        }
        const role = await decryptData(localStorage.getItem("role"));
        if (!role) {
          router.push("/login");
          return;
        }
        if (!role || !allowedRoles.includes(role)) {
          router.push("/login");
          return;
        }
      };
      checkUserRole();
    }, [router]);

    return <WrappedComponent {...props} />;
  };

  return RoleChecker;
};

export default checkRole;
