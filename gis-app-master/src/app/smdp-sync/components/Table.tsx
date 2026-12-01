"use client";
import { SMDP_SYNC_API } from "@/services/endpoints";
import Button from "@/components/Button";
import DeleteModal from "@/components/DeleteModal";
import TableHeading from "@/components/Table/TableHeading";
import { useAttributeGroups } from "@/features/attribute-groups";
import { useProjects, Project } from "@/features/projects";
import { useSectors, Sector } from "@/features/sectors";
import apiClient, { AxiosError } from "@/services/client";
import { sort } from "fast-sort";
import { motion } from "framer-motion";
import { dmSans, inter } from "@/styles/fonts";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import arrowLeft from "@/public/icons/arrow-left.svg";
import arrowRight from "@/public/icons/arrow-right.svg";
import calender from "@/public/icons/calendar.svg";
import cancel from "@/public/icons/cancel.svg";
import clock from "@/public/icons/clock.svg";
import complete from "@/public/icons/complete.svg";
import Form from "./Form";

interface ListProps {
  refresh: boolean;
  setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
  showData: boolean;
  setShowData: React.Dispatch<React.SetStateAction<boolean>>;
}
const ProjectsList = ({
  refresh,
  setRefresh,
  showData,
  setShowData,
}: ListProps) => {
  const { data, setData, setError, isLoading } = useProjects({
    refresh,
  });
  const { data: sectorsData } = useSectors({ refresh });
  useAttributeGroups({ refresh });
  const [, setOriginalData] = useState<Project[]>([]);

  const deleteMessage = "Deleted Successfully!";

  const notifyCreate = (message: string) => toast.success(message);
  const notifyError = (message: string) => toast.error(message);

  const [sortConfig, setSortConfig] = useState<{
    key: keyof Project;
    direction: "asc" | "desc";
  } | null>(null);

  const handleSort = (key: keyof Project) => {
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

  useEffect(() => {
    setOriginalData(data);
  }, [refresh, data]);

  const handleDelete = async (id: number) => {
    try {
      await apiClient.delete(`${SMDP_SYNC_API}/${id}`);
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

  const handleRowsPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRows(parseInt(e?.target.value, 10));
    setCurrentPage(1);
  };

  const indexOfLastRow = currentPage * rows;
  const indexOfFirstRow = indexOfLastRow - rows;
  const currentData = data.slice(indexOfFirstRow, indexOfLastRow);

  const totalPages = Math.ceil(data.length / rows);
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };


  const getName = (id: number, data: Sector[]) => {
    const sector = data.find((sector) => sector.id === id);
    return sector?.name;
  };

  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (showData) {
      const timer = setTimeout(() => {
        setLoading(false);
        setIsVisible(true);
      }, 20000);

      return () => clearTimeout(timer);
    } else {
      setLoading(true);
    }
  }, [showData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [isVisible]);

  return (
    <>
      <>
        {isLoading && (
          <div className="col text-center">
            <div className="spinner-border text-primary"></div>
          </div>
        )}
        <div className="row d-flex p-3">
          <div className="col-lg-6 col-md-6 col-sm-12">
            <h4 className="fw-bold">SMDP SYNCHRONIZATION</h4>
          </div>
          <div className="col-lg-6 col-md-6 col-sm-12">
            <div className="row d-flex ">
              <div className="col d-none d-lg-block"></div>
              <div className="col text-end">
                <span className="fw-bold">
                  {new Date().toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>{" "}
                Today
              </div>
              <div className="col text-end">
                <Form
                  api={SMDP_SYNC_API}
                  method="POST"
                  setRefresh={setRefresh}
                  refresh={refresh}
                  showData={showData}
                  setShowData={setShowData}
                />
              </div>
            </div>
          </div>
        </div>
      </>
      {showData && (
        <>
          {loading ? (
            <div className="col text-center">
              <div className="spinner-border text-primary"></div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <p className="text-center fw-bold">SMDP SYNCHRONIZING...</p>
              </motion.div>
            </div>
          ) : (
            <>
              {isVisible && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1 }}
                >
                  <p className="text-center text-success fw-bold">
                    SMDP Synchronized
                  </p>
                </motion.div>
              )}
              <div className="row p-3">
                <div className="col-lg-6 col-md-6 col-sm-12">
                  <p>
                    Showing:{" "}
                    <span className="fw-bold">{data?.length} Projects</span>
                  </p>
                </div>
              </div>

              <div className="table-responsive">
                <table
                  className="table table-hover mb-5"
                  style={{
                    border: ".41px solid rgba(81,81,81,0.20) !important",
                  }}
                >
                  <thead>
                    <tr
                      className={`color-dark-blue cursor-pointer ${inter.className}`}
                      style={{
                        border: ".41px solid rgba(81,81,81,0.20) !important",
                        fontSize: ".85rem",
                      }}
                    >
                      <TableHeading
                        name="id"
                        handleSort={() => handleSort("id")}
                      />
                      <TableHeading
                        name="name"
                        handleSort={() => handleSort("name")}
                      />
                      <TableHeading
                        name="sector"
                        handleSort={() => handleSort("sectorId")}
                      />
                      <TableHeading
                        name="address"
                        handleSort={() => handleSort("address")}
                      />
                      <TableHeading
                        name="city"
                        handleSort={() => handleSort("city")}
                      />
                      <TableHeading
                        name="location coordinates"
                        handleSort={() => handleSort("locationCoordinates")}
                      />
                      <TableHeading
                        name="status"
                        handleSort={() => handleSort("status")}
                      />
                      <th colSpan={3}>
                        <div className="text-center"></div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentData?.map((d) => (
                      <tr
                        className={dmSans.className}
                        style={{
                          border: ".41px solid rgba(81,81,81,0.20) !important",
                          fontSize: ".85rem",
                        }}
                        key={d.id}
                      >
                        <td>{d.id}</td>
                        <td>{d.name}</td>
                        <td>{getName(d.sectorId, sectorsData)}</td>
                        <td>{d.address}</td>
                        <td>{d.city}</td>
                        <td>{d.locationCoordinates}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {d.status === "scheduled" ? (
                            <Image src={calender} alt="calender" />
                          ) : d.status === "not confirmed" ? (
                            <Image src={clock} alt="clock" />
                          ) : d.status === "cancel" ? (
                            <Image src={cancel} alt="cancel" />
                          ) : d.status === "completed" ? (
                            <Image src={complete} alt="complete" />
                          ) : d.status === "active" ? (
                            <Image src={calender} alt="calender" />
                          ) : d.status === "draft" ? (
                            <Image src={clock} alt="clock" />
                          ) : (
                            ""
                          )}
                          &nbsp;{d.status}
                        </td>
                        <td>
                          <DeleteModal handleDelete={handleDelete} id={d.id} />
                        </td>
                        <td></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="row d-flex mb-3">
                  <div className="col-lg-6 col-md-6 col-sm-12 mt-2">
                    {indexOfFirstRow + 1} -{" "}
                    {Math.min(indexOfLastRow, data.length)} of {data.length}
                  </div>
                  <div className="col-lg-6 col-md-6 col-sm-12">
                    <div className="row d-flex justify-content-end">
                      <div className="col-lg-2 col-md-1 col-sm-12"></div>
                      <div className="col-lg-5 col-md-6 col-sm-12 text-end">
                        <label htmlFor="rowPerPage" className="form-label mt-2">
                          Rows Per Page:
                        </label>
                      </div>
                      <div className="col-lg-1 col-md-6 col-sm-12 text-start p-0">
                        <select
                          className="form-select form-select-sm color-light-dark rounded bg-color-sea-green text-white shadow"
                          style={{ color: "#fff" }}
                          aria-label="Rows per page"
                          name="rowPerPage"
                          value={rows}
                          onChange={handleRowsPerPage}
                        >
                          {[10, 20, 30, 40, 50].map((num) => (
                            <option key={num} value={num}>
                              &nbsp;{num}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-lg-3 col-md-4 col-sm-12 text-end">
                        <Button
                          className="btn bg-color-sea-green shadow me-2"
                          onClick={handlePreviousPage}
                          disabled={currentPage === 1}
                        >
                          <Image src={arrowLeft} alt="arrow left" />
                        </Button>
                        <Button
                          className="btn bg-color-sea-green shadow"
                          onClick={handleNextPage}
                          disabled={currentPage === totalPages}
                        >
                          <Image src={arrowRight} alt="arrow right" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
};

export default ProjectsList;
