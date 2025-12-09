import { useEffect, useState} from 'react';
import BarChart from './BarChart';
import Service from '@/app/lib/services/api.services';

const service = new Service()
export default function LeadSourceBreakdown() {

const [Labels , setLabels] = useState("")
const [Dataset , setDataset] = useState()
// const [] = useState()

useEffect (()=>{

    const fetchData = async ()=> {
        try{
            const result = await service.get("user/lead-sources")
            const sources = result.sources || [];
            console.log("data is :", sources)

              if (!Array.isArray(sources) || sources.length === 0) {
          setLabels([]);
          setDataset([]);
          return;
        }

          const newLabels = sources.map((prop) => prop.name);
        const newDataset = sources.map((prop) => prop.value);

        setLabels(newLabels);
        setDataset(newDataset);

        } catch (error) {
            console.log("Error in Fetching data...")
        }
    }

    fetchData();
},[])

    return (
        <div className="w-full h-full">
            <BarChart 
                labels={Labels}
                dataset={Dataset}
            />
        </div>
    );
}
