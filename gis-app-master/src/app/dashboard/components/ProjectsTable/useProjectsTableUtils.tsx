import { OptionType } from "@/components/types";
import { District } from "@/features/districts";
import { Sector } from "@/features/sectors";
import { User } from "@/features/users";
import { GET_ALL_STAFF_API } from "@/features/users/services/usersApi";
import useSharedData from "@/hooks/useSharedData";
import { DISTRICT_API, SECTOR_API } from "@/services/endpoints";
import { useMemo } from "react";

/**
 * Filter options of a projects table. Every card on the dashboard has a table, so the three lists
 * are loaded once and shared (useSharedData), not once per card.
 */
const useProjectsTableUtils = () => {
  const { data: districts } = useSharedData<District>(DISTRICT_API);
  const { data: sectors } = useSharedData<Sector>(SECTOR_API);
  const { data: users } = useSharedData<User>(GET_ALL_STAFF_API);

  const rowCountOptions: OptionType[] = useMemo(() => {
    const rowCounts = [10, 20, 30, 40, 50];
    return rowCounts.map((d) => ({
      value: d.toString(),
      label: d.toString(),
    }));
  }, []);

  const districtOptions = districts.map((district) => {
    return {
      value: district.districtName,
      label: district.districtName,
    };
  });

  const sectorOptions = sectors.map((sector) => {
    return {
      value: sector.name,
      label: sector.name,
    };
  });

  const userOptions = users.map((user) => {
    return {
      value: user.name,
      label: user.name,
    };
  });

  return { rowCountOptions, districtOptions, sectorOptions, userOptions };
};

export default useProjectsTableUtils;
