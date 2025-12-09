"use client";

import Dashboard from "@/app/users/concierge/dashboard/Dashboard";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";

// const allowedRoles = ["concierge", "admin"];

const Home = () => {
  // const searchParams = useSearchParams();
  // const [userId, setUserId] = useState(null);

  // useEffect(() => {
  //   const id = searchParams.get("id");
  //   if (id) {
  //     setUserId(id);
  //   }
  // }, [searchParams]);

  // if (!userId) {
  //   return <LoadingBar />;
  // }

  return (
    <div className="flex flex-row bg-titan-white">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <Dashboard />
      </div>
    </div>
  );
};

// export default checkRole(Home, allowedRoles);
export default Home;
