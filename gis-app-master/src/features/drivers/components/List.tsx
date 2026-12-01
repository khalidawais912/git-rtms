"use client";
import { DRIVER_API } from "@/services/endpoints";
import Avatar from "@/components/Avatar";
import DeleteModal from "@/components/DeleteModal";
import Loader from "@/components/Loader/Loader";
import Actions from "@/components/Table/Actions";
import Pagination from "@/components/Table/Pagination";
import RowHeader from "@/components/Table/RowHeader";
import TableData from "@/components/Table/TableData";
import TableHeader from "@/components/Table/TableHeader";
import TableHeading from "@/components/Table/TableHeading";
import { useDriver } from "../hooks";
import { Driver } from "../types";
import apiClient, { AxiosError } from "@/services/client";
import { sort } from "fast-sort";
import { useState } from "react";
import { toast } from "react-toastify";
import Form from "./Form";
import TableWrapper from "@/components/Table/TableWrapper";

interface ListProps {
  refresh: boolean;
  setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
}
const List = ({ refresh, setRefresh }: ListProps) => {
  const { data, setData, setError, isLoading } = useDriver({
    refresh,
  });

  const [isPageLimit, setPageLimit] = useState(false);

  const deleteMessage = "Deleted Successfully!";

  const notifyCreate = (message: string) => toast.success(message);
  const notifyError = (message: string) => toast.error(message);

  const [searchTerm, setSearchTerm] = useState("");

  const [filteredData, setFilteredData] = useState<Driver[]>([]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentPage(1);
    const filtered = data.filter((item) =>
      [item.id.toString(), item.driverName, item.mobileNumber]
        .filter((field) => field)
        .map((field) => field.toLowerCase())
        .some((field) => field.includes(e.target.value.toLowerCase())),
    );
    setFilteredData(filtered);
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    handleSearch(e);
  };

  const [sortConfig, setSortConfig] = useState<{
    key: keyof Driver;
    direction: "asc" | "desc";
  } | null>(null);

  const handleSort = (key: keyof Driver) => {
    let direction: "asc" | "desc" = "asc";

    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    const sortedData = sort(data)[direction](key);
    setSortConfig({ key, direction });
    setData([...sortedData]);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.delete(`${DRIVER_API}/${id}`);
      setData((prevData) => prevData.filter((item) => item.id !== id));
      notifyCreate(deleteMessage);
    } catch (err) {
      console.error("failed to delete item", err);
      setError((err as AxiosError).message);
      notifyError((err as AxiosError).message);
    }
  };

  const [rows, setRows] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);



  const paginatedData = (searchTerm ? filteredData : data).slice(
    (currentPage - 1) * rows,
    currentPage * rows,
  );





  return (
    <>
      <>
        {isLoading && <Loader />}
        <TableHeader
          heading="Drivers"
          searchTerm={searchTerm}
          filteredData={filteredData}
          data={data}
          handleChange={handleChange}
          form={
            <div className="col-auto">
              <Form
                api={DRIVER_API}
                method="POST"
                setRefresh={setRefresh}
                refresh={refresh}
              />
            </div>
          }
        />
      </>
      <TableWrapper
        setRows={setRows}
        currentPage={currentPage}
        data={data}
        isPageLimit={isPageLimit}
      >
        {(firstRowRef) => (
          <>
            <thead>
              <tr>
                <TableHeading name="id" handleSort={() => handleSort("id")} />
                <TableHeading
                  className="text-nowrap"
                  name="driver name"
                  handleSort={() => handleSort("driverName")}
                />
                <TableHeading
                  className="text-nowrap"
                  name="driver image"
                  handleSort={() => handleSort("driverImage")}
                />
                <TableHeading
                  className="text-nowrap"
                  name="mobile number"
                  handleSort={() => handleSort("mobileNumber")}
                />
                <TableHeading name="ACTIONS" textClassName="text-center" />
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((d, i) => (
                <tr key={i} ref={i === 0 ? firstRowRef : null}>
                  <RowHeader>{d.id}</RowHeader>
                  <TableData>{d.driverName}</TableData>
                  <TableData>
                    {d.driverImage && d.driverImage.length > 0 && (
                      <Avatar
                        src={`${process.env.NEXT_PUBLIC_BACKEND_API}${d.driverImage}`}
                        width={70}
                        height={70}
                      />
                    )}
                  </TableData>
                  <TableData>{d.mobileNumber}</TableData>
                  <TableData>
                    <Actions
                      deleteNode={
                        <DeleteModal handleDelete={handleDelete} id={d.id} />
                      }
                      formNode={
                        <Form
                          api={DRIVER_API}
                          method="PUT"
                          id={d.id}
                          setRefresh={setRefresh}
                          refresh={refresh}
                        />
                      }
                    />
                  </TableData>
                </tr>
              ))}
            </tbody>
          </>
        )}
      </TableWrapper>
      <Pagination
        searchTerm={searchTerm}
        filteredData={filteredData}
        data={data}
        rows={rows}
        setRows={setRows}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setPageLimit={setPageLimit}
      />
    </>
  );
};

export default List;
