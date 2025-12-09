// ClientSideComponent.js

"use client";

import { SiteVisitRequests } from "./components/SiteVisitsReq";
import StatusBar from "./components/StatusBar";
const ClientSideComponent = () => {
  return (
  <>
  <StatusBar />
  <SiteVisitRequests />;
  </>
  )
};

export default ClientSideComponent;
