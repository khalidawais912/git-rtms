"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { getSession } from "@/utils/session";
import { FaDownload, FaSearch } from "react-icons/fa";
import { useEffectEvent } from "@/hooks/useEffectEvent";

interface PresentRecord {
  employeeName: string;
}

const PresentAttendance = () => {
  const [attendanceData, setAttendanceData] = useState<PresentRecord[]>();

  const [pageName] = useState("Present");
  const [filteredData, setFilteredData] = useState<PresentRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(40);


  const getFormattedDate = (date: Date | string) => {
    const d = new Date(date);
    let month = "" + (d.getMonth() + 1);
    let day = "" + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;

    return [year, month, day].join("-");
  };

  const fetchAttendance = async (date: Date | string) => {
    const token = getSession("token");

    if (!token) {
      alert("Please log in to access the page");
      return;
    }

    try {
      const response = await axios.post(
        "http://110.39.184.210:5441/api/Admin/DailyPresent",
        {
          startDate: getFormattedDate(date),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setAttendanceData(response.data.attendanceList || []);
      setFilteredData(response.data.attendanceList || []);

      if (response.data.date) {
        setSelectedDate(getFormattedDate(response.data.date));
      }
    } catch (err) {
      alert("Failed to fetch attendance");
    }
  };

  const onMount = useEffectEvent(() => {
    fetchAttendance(new Date());
  });
  useEffect(() => onMount(), [onMount]);


  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentPage(1);
    const searchValue = e.target.value.toLowerCase();
    setSearchTerm(searchValue);

    const filtered = (attendanceData ?? []).filter((data) =>
      data.employeeName.toLowerCase().includes(searchValue),
    );
    setFilteredData(filtered);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setFilteredData(attendanceData ?? []);
  };

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredData.slice(
    indexOfFirstRecord,
    indexOfLastRecord,
  );

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const totalPages = Math.ceil(filteredData.length / recordsPerPage);

  return (
    <>
      <div className="bg-light py-5">
        <section className="mx-5 pt-2 pb-5 ">
          <h1>{pageName}</h1>
          <p className="text-secondary fs-5">
            Dashboard / Attendance / Present
          </p>
        </section>
        <section className="mx-5 pt-2 pb-2">
          <div className="row d-flex justify-content-between">
            <div className="col-lg-3 col-md-9 col-sm-12 mt-2 position-relative">
              <input
                type="text"
                className="form-control py-2 input_shadow"
                placeholder="Employee Name"
                aria-label="Search Employee Name"
                value={searchTerm}
                onChange={handleSearch}
              />
              {searchTerm && (
                <span
                  className="position-absolute clear-icon"
                  style={{
                    right: "20px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                  onClick={clearSearch}
                >
                  <i className="fas fa-times"></i>{" "}
                </span>
              )}
            </div>
            <div className="col-lg-4 col-md-9 col-sm-12 d-flex mt-2 table-responsive overflow-hidden">
              <div>
                <div
                  className="rounded-circle d-flex justify-content-center align-items-center"
                  style={{
                    width: "40px",
                    height: "40px",
                    background: "linear-gradient( #5746DD , #26AE92)",
                  }}
                >
                  <FaDownload className="text-white" />
                </div>
              </div>
              &nbsp;
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                }}
                className="form-control py-2 input_shadow"
                aria-label="Select Date"
              />
              &nbsp;
              <div>
                <div
                  className="rounded-circle d-flex justify-content-center align-items-center"
                  style={{
                    width: "40px",
                    height: "40px",
                    background: "linear-gradient( #5746DD , #26AE92)",
                  }}
                >
                  <FaSearch className="text-white" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-5 mt-2 bg-white">
          <div className="table-responsive">
            <table className="table table-hover table-striped table-hover border-top m-0 p-0 shadow-sm">
              <thead className="border-gradient">
                <tr>
                  <th
                    className="fw-bold py-2"
                    style={{ fontSize: "16px" }}
                    scope="col"
                  >
                    Sr
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    Name
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    In Time
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    Punch In
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    Out Time
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    Punch out
                  </th>
                  <th className="fw-bold py-2" style={{ fontSize: "16px" }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentRecords && currentRecords.length > 0 ? (
                  currentRecords.map((dailyAttn, index) => (
                    <tr key={index}>
                      <td>dailyAttn.userId</td>
                      <td>
                        <p
                          className="fs-6 p-0 m-0 fw-bold"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          dailyAttn.employeeName
                        </p>
                        <p className="p-0 m-0">dailyAttn.employeeDesignation</p>
                      </td>
                      <td>dailyAttn.punchInTime</td>
                      <td>dailyAttn.punchInStatus</td>
                      <td>dailyAttn.punchOutTime</td>
                      <td>dailyAttn.punchOutStatus</td>
                      <td>
                        <div className="dropdown">
                          <span
                            className="dots"
                            role="button"
                            id={`dropdownMenuButton${index}`}
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                          </span>
                          <ul
                            className="dropdown-menu"
                            aria-labelledby={`dropdownMenuButton${index}`}
                          >
                            <li>
                              <a className="dropdown-item" href="#">
                                Add Leave
                              </a>
                            </li>
                            <li>
                              <a className="dropdown-item" href="#">
                                Add Visit
                              </a>
                            </li>
                            <li>
                              <a className="dropdown-item" href="#">
                                Others
                              </a>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center">
                      No attendance data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <nav aria-label="Page navigation">
            <ul className="pagination justify-content-center">
              <li
                className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => paginate(currentPage - 1)}
                >
                  Previous
                </button>
              </li>
              {[...Array(totalPages)].map((_, i) => (
                <li
                  key={i}
                  className={`page-item ${
                    currentPage === i + 1 ? "active" : ""
                  }`}
                >
                  <button className="page-link" onClick={() => paginate(i + 1)}>
                    {i + 1}
                  </button>
                </li>
              ))}
              <li
                className={`page-item ${
                  currentPage === totalPages ? "disabled" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => paginate(currentPage + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </section>
      </div>
    </>
  );
};

export default PresentAttendance;
