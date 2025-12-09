"use client";

import { useEffect, useState } from "react";
import BarChart from "./BarChart";
import Service from "@/app/lib/services/api.services";

const service = new Service();

export default function MostViewedProperty() {
  const [labels, setLabels] = useState([]);
  const [dataset, setDataset] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await service.get("/user/most-viewed-properties");
        const properties = result.properties || [];

        if (!Array.isArray(properties) || properties.length === 0) {
          setLabels([]);
          setDataset([]);
          return;
        }

        const newLabels = properties.map((prop) => prop.name);
        const newDataset = properties.map((prop) => prop.views);

        setLabels(newLabels);
        setDataset(newDataset);
      } catch (err) {
        console.error("Error fetching most-viewed-properties:", err);
        setError("Unable to load most viewed properties.");
      }
    };

    fetchData();
  }, []);

  if (error) {
    return (
      <div className="p-4 bg-red-100 text-red-800 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <BarChart
        labels={labels}
        dataset={dataset}
      />
    </div>
  );
}
