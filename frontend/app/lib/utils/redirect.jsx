import { useRouter } from "next/navigation";

const profileRoutes = {
  buyer: "/users/buyer/profile",
  seller: "/users/seller/profile",
  concierge: "/users/concierge/profile",
  agent: "/users/agent/profile",
  vendor: "/users/vendor/profile",
  broker: "/users/broker/profile",
  admin: "/users/admin/profile",
  default: "/users/broker/profile",
};

const dashboardRoutes = {
  buyer: "/users/buyer/dashboard",
  seller: "/users/seller/dashboard",
  concierge: "/users/concierge/dashboard",
  agent: "/users/agent/dashboard",
  vendor: "/users/vendor/dashboard",
  broker: "/users/broker/dashboard",
  admin: "/users/admin",
  default: "/users",
};

const milestoneRoute = "/deals-milestone";
const siteVisit = "/users/concierge/site-visit";

export const useRedirect = () => {
  const router = useRouter();

  const getRoute = (routesMap, userType, fallback) => {
    return routesMap[userType] || routesMap.default || fallback;
  };

  const redirectToProfile = (userType, id = null) => {
    const path = getRoute(profileRoutes, userType, "/");
    router.push(id ? `${path}?id=${id}` : path);
  };

  const redirectToHome = (userType, id = null) => {
    const path = getRoute(dashboardRoutes, userType, "/");
    router.push(id ? `${path}?id=${id}` : path);
  };

  const redirectToMilestone = (userType, id = null) => {
    if (!userType) throw new Error("User type is required");
    const path = milestoneRoute;
    router.push(id ? `${path}?id=${id}` : path);
  };


  const redirectToSiteVisit = (id) => {
    const path = "/users/concierge/site-visit";
    router.push(id ? `${path}?id=${id}` : `${path}?id=new`);
  };


  return {
    redirectToProfile,
    redirectToHome,
    redirectToMilestone,
    redirectToSiteVisit,
  };
};
